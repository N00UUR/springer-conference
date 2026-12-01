import { useRef, useState, type FormEvent } from 'react'
import ActionLink from '../../components/ui/ActionLink'
import PaymentPanel from '../../components/payment/PaymentPanel'
import PaymentNotice from '../../components/payment/PaymentNotice'
import PaymentLayout from '../../components/payment/PaymentLayout'
import PaymentStatusCard from '../../components/payment/PaymentStatusCard'
import PaymentSummary from '../../components/payment/PaymentSummary'
import PaymentFormActions from '../../components/payment/PaymentFormActions'
import { formatRegistrationAmount } from '../../data/registrationFees'
import { getPaymentTotal, normalizeDigits, type PaymentCurrency } from '../../data/paymentFlow'
import './CardPayment.css'

type DetailsProps = Readonly<{
  ids: readonly string[]
  currency: PaymentCurrency
  alreadyPaid: number
  onBack: () => void
  onCancel: (lastFour?: string) => void
  onPay: (lastFour: string) => void
}>

export function CardDetailsForm({ ids, currency, alreadyPaid, onBack, onCancel, onPay }: DetailsProps) {
  const amount = formatRegistrationAmount(getPaymentTotal(ids, currency) - alreadyPaid, currency)
  const cardInput = useRef<HTMLInputElement>(null)
  function lastFour() {
    return normalizeDigits(cardInput.current?.value ?? '').replace(/\D/g, '').slice(-4)
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onPay(lastFour())
  }

  return <PaymentLayout online step={5} title="Secure Card Payment"
    description="Use sample card details. This test payment runs in your browser.">
    <div className="payment-transfer__grid card-payment">
      <div className="payment-transfer__main">
        <PaymentPanel title="Secured Payment" number="01" shadow className="card-payment__panel">
          <form className="card-payment__form" autoComplete="off" onSubmit={submit}>
            <label className="payment-field">Cardholder Name *
              <input required pattern={'.*\\S.*'} placeholder="Name as shown on card" />
            </label>
            <label className="payment-field">Card Number *
              <input ref={cardInput} required inputMode="numeric" placeholder="0000 0000 0000 0000"
                maxLength={30} pattern=" *[0-9][0-9 ]*" onInput={e => {
                  e.currentTarget.value = normalizeDigits(e.currentTarget.value).replace(/-/g, ' ')
                }} />
            </label>
            <div className="card-payment__pair">
              <label className="payment-field">Expiry Date *
                <input required placeholder="MM/YY" inputMode="text" pattern=".*[0-9].*"
                  onInput={e => { e.currentTarget.value = normalizeDigits(e.currentTarget.value) }} />
              </label>
              <label className="payment-field">CVV *
                <input required type="password" inputMode="numeric" pattern="[0-9]+" maxLength={4}
                  onInput={e => { e.currentTarget.value = normalizeDigits(e.currentTarget.value).replace(/\D/g, '') }} placeholder="•••" />
              </label>
            </div>
            <PaymentNotice title={`Payment currency: ${currency}`}>Based on your selected country. Egyptian participants pay in EGP; international participants pay in USD.</PaymentNotice>
            <ActionLink label={`Pay ${amount} Now`} buttonType="submit" arrow />
          </form>
        </PaymentPanel>
        <PaymentFormActions onBack={onBack} onCancel={() => onCancel(lastFour())} />
      </div>
      <PaymentSummary ids={ids} currency={currency} alreadyPaid={alreadyPaid} online />
    </div>
  </PaymentLayout>
}

export function CardVerificationForm({ onVerify, onCancel }: Readonly<{ onVerify: () => void; onCancel: () => void }>) {
  // One native field supports keyboard editing, paste and mobile input across the six visual slots.
  const input = useRef<HTMLInputElement>(null)
  const [code, setCode] = useState('')
  const [caret, setCaret] = useState(0)
  function resend() {
    setCode('')
    setCaret(0)
    input.current?.focus()
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    if (code.length === 6) onVerify()
  }
  return <PaymentLayout online step={5} statusOnly>
    <PaymentStatusCard tone="pending" symbol="lock" label="VERIFICATION" title="Security verification"
      description="Enter any six digits to verify this test payment.">
      <form className="card-verification" onSubmit={submit} autoComplete="off">
        <div className="card-verification__code">
          {Array.from({ length: 6 }, (_, i) =>
            <span key={i} aria-hidden="true" data-caret={i === Math.min(5, caret)}>{code[i]}</span>)}
          <input ref={input} aria-label="One-time code" type="text" inputMode="numeric"
            value={code} required pattern="[0-9]{6}"
            onChange={e => {
              const digits = normalizeDigits(e.currentTarget.value).replace(/\D/g, '').slice(0, 6)
              setCode(digits)
              setCaret(Math.min(digits.length, e.currentTarget.selectionStart ?? digits.length))
            }}
            onSelect={e => setCaret(e.currentTarget.selectionStart ?? code.length)}
            onClick={e => {
              const input = e.currentTarget
              const bounds = input.getBoundingClientRect()
              const position = Math.max(0, Math.min(code.length, Math.floor((e.clientX - bounds.left) * 6 / bounds.width)))
              input.setSelectionRange(position, position)
              setCaret(position)
            }} />
        </div>
        <button className="card-verification__resend" type="button" onClick={resend}>Resend code</button>
        <div className="payment-status-card__actions">
          <ActionLink label="Verify Payment" buttonType="submit" disabled={code.length !== 6} />
          <ActionLink label="Cancel Payment" variant="outline" className="card-verification__cancel" onClick={onCancel} />
        </div>
      </form>
    </PaymentStatusCard>
  </PaymentLayout>
}
