import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import ActionLink from '../../components/ui/ActionLink'
import { ApiError } from '../../data/api'
import { loadMyPayments, loadMyRefunds, requestPayment, requestRefund, type Payment } from '../../data/accountTransactions'
import type { ConferenceRegistration } from '../../data/conferenceRegistration'
import { normalizeWalletPhone } from '../../data/paymentFlow'
import { paymentMethods, type PaymentMethodId } from '../../data/paymentMethods'
import useDirectory from '../../hooks/useDirectory'
import './AccountTransactions.css'

type AccountAccess = { token: string; onSignOut: (notice: string) => void }
const codes = { card: 'CARD', fawry: 'FAWRY', vodafone: 'VODAFONE_CASH' } as const

function useAccountHistory<T>(load: (token: string, signal: AbortSignal) => Promise<T[]>, { token, onSignOut }: AccountAccess) {
  const fetchRecords = useCallback(async (signal: AbortSignal) => {
    try {
      return await load(token, signal)
    } catch (error) {
      if (!signal.aborted && error instanceof ApiError && error.status === 401) {
        onSignOut('Your session has expired. Please sign in again.')
      }
      throw error
    }
  }, [load, token, onSignOut])
  return useDirectory(fetchRecords)
}

function WalletField({ optional = false }: { optional?: boolean }) {
  return <label>{optional ? 'Refund wallet phone (optional)' : 'Vodafone Cash wallet phone'}
    <input name="wallet" type="tel" inputMode="numeric" required={!optional} />
  </label>
}

function PaymentForm({ payments, registration, busy, onRequest }: {
  payments: readonly Payment[]; registration: ConferenceRegistration; busy: boolean
  onRequest: (method: string, phone: string) => void
}) {
  const [selected, setSelected] = useState<PaymentMethodId | ''>('')
  const [error, setError] = useState('')
  const allowed = paymentMethods.filter(method => (!method.egyptOnly || registration.currency_code === 'EGP')
    && !payments.some(payment => payment.payment_method === codes[method.id] && payment.payment_status === 'PENDING'))
  const receivedCents = payments.reduce((total, payment) => payment.payment_status === 'SUCCESSFUL'
    ? total + Math.round(Number(payment.received_amount) * 100) : total, 0)
  if (['PAID', 'CANCELLED'].includes(registration.registration_status)
    || receivedCents >= Math.round(Number(registration.total_amount) * 100) || !allowed.length) return null

  const method = allowed.find(item => item.id === selected)
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!method || busy) return
    const phone = normalizeWalletPhone(String(new FormData(event.currentTarget).get('wallet') ?? ''))
    if (method.id === 'vodafone' && !/^\d{11}$/.test(phone)) {
      setError('Enter an 11-digit wallet phone number.')
      return
    }
    setError('')
    onRequest(codes[method.id], phone)
  }
  return <form onSubmit={submit}>
    <p>Creating a request records your payment method. No money is collected here.</p>
    <fieldset disabled={busy}>
      <label>Payment method
        <select required value={method?.id ?? ''} onChange={event => {
          setSelected(allowed.find(item => item.id === event.target.value)?.id ?? ''); setError('')
        }}>
          <option value="" disabled>Select a method</option>
          {allowed.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      {method?.id === 'vodafone' && <WalletField />}
      {error && <p role="alert">{error}</p>}
      <ActionLink buttonType="submit" label="Create payment request" disabled={!method || busy} />
    </fieldset>
  </form>
}

function RefundForm({ payment, busy, onRequest, onCancel }: {
  payment: Payment; busy: boolean; onRequest: (phone: string) => void; onCancel: () => void
}) {
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const phone = normalizeWalletPhone(String(new FormData(event.currentTarget).get('wallet') ?? ''))
    if (phone && !/^\d{11}$/.test(phone)) {
      setError('Enter an 11-digit wallet phone number or leave the field empty.')
      return
    }
    setError('')
    onRequest(phone)
  }
  return <form onSubmit={submit}>
    <p>Request a refund of {payment.received_amount} {payment.currency_code} for payment #{payment.payment_id}.</p>
    <fieldset disabled={busy}>
      <WalletField optional />
      {error && <p role="alert">{error}</p>}
      <ActionLink label="Submit refund request" buttonType="submit" disabled={busy} />
      <button type="button" className="account-page__switch" onClick={onCancel}>Cancel</button>
    </fieldset>
  </form>
}

export default function AccountTransactions({ token, onSignOut, registration }: AccountAccess & { registration: ConferenceRegistration }) {
  const payments = useAccountHistory(loadMyPayments, { token, onSignOut })
  const refunds = useAccountHistory(loadMyRefunds, { token, onSignOut })
  const [selectedRefundId, setSelectedRefundId] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState('')
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])

  async function send(action: (signal: AbortSignal) => Promise<unknown>, refresh: () => void, success: string) {
    if (pending.current) return
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setFeedback('')
    try {
      await action(controller.signal)
      if (controller.signal.aborted) return
      setFeedback(success)
      setSelectedRefundId(null)
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof ApiError && error.status === 401) {
        onSignOut('Your session has expired. Please sign in again.')
        return
      }
      setFeedback(error instanceof ApiError && error.status < 500 ? error.message
        : 'The result could not be confirmed. Check the updated history before trying again.')
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
    refresh()
  }

  const paymentList = payments.directory
  const refundList = refunds.directory
  return <div className="account-transactions">
    {feedback && <p role="status">{feedback}</p>}
    <section aria-labelledby="payment-requests-title">
      <h2 id="payment-requests-title">Payment requests</h2>
      {paymentList.status === 'loading' && <p role="status">Loading payments…</p>}
      {paymentList.status === 'error' && <button type="button" className="account-page__switch" onClick={payments.retry}>Retry loading payments</button>}
      {paymentList.status === 'ready' && <>
        {paymentList.records.length ? <ul>{paymentList.records.map(payment => {
          const method = paymentMethods.find(item => codes[item.id] === payment.payment_method)
          const canRefund = payment.payment_status === 'SUCCESSFUL' && Number(payment.received_amount) > 0
            && refundList.status === 'ready' && !refundList.records.some(refund => refund.payment_id === payment.payment_id)
          return <li key={payment.payment_id}>
            <h3>Payment #{payment.payment_id} · {method?.name ?? payment.payment_method}</h3>
            <p>Status · {payment.payment_status}</p>
            <p>Requested · {payment.requested_amount} {payment.currency_code}</p>
            <p>Received · {payment.received_amount} {payment.currency_code}</p>
            {canRefund && (selectedRefundId === payment.payment_id
              ? <RefundForm payment={payment} busy={busy} onCancel={() => setSelectedRefundId(null)}
                onRequest={phone => send(signal => requestRefund(payment.payment_id, phone, token, signal), refunds.retry, 'Refund request submitted.')} />
              : <button type="button" disabled={busy} className="account-page__switch" onClick={() => setSelectedRefundId(payment.payment_id)}>Request refund</button>)}
          </li>
        })}</ul> : <p>You have no payment requests yet.</p>}
        <PaymentForm payments={paymentList.records} registration={registration} busy={busy}
          onRequest={(method, phone) => send(signal => requestPayment(method, phone, token, signal), payments.retry, 'Payment request created.')} />
      </>}
    </section>
    <section aria-labelledby="refund-requests-title">
      <h2 id="refund-requests-title">Refund requests</h2>
      {refundList.status === 'loading' && <p role="status">Loading refunds…</p>}
      {refundList.status === 'error' && <button type="button" className="account-page__switch" onClick={refunds.retry}>Retry loading refunds</button>}
      {refundList.status === 'ready' && (refundList.records.length
        ? <ul>{refundList.records.map(refund => <li key={refund.refund_id}>
          <h3>Refund #{refund.refund_id} · Payment #{refund.payment_id}</h3>
          <p>Status · {refund.refund_status}</p>
          <p>Refund amount · {refund.refund_amount} {registration.currency_code}</p>
        </li>)}</ul> : <p>You have no refund requests yet.</p>)}
    </section>
    <button type="button" className="account-page__switch"
      disabled={busy || paymentList.status === 'loading' || refundList.status === 'loading'}
      onClick={() => { payments.retry(); refunds.retry() }}>Refresh payment and refund status</button>
  </div>
}
