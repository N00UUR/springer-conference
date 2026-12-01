import { useState, type ReactNode } from 'react'
import { ArrowLeft, Check, Download, Mail } from 'lucide-react'
import ActionLink from '../../components/ui/ActionLink'
import PaymentLayout from '../../components/payment/PaymentLayout'
import PaymentStatusCard from '../../components/payment/PaymentStatusCard'
import PaymentNotice from '../../components/payment/PaymentNotice'
import { contact, homeLink } from '../../data/conferenceLinks'
import { formatRegistrationAmount } from '../../data/registrationFees'
import { validWalletPhone, type PaymentCurrency } from '../../data/paymentFlow'
import { downloadReceipt } from '../../components/payment/downloadReceipt'
import type { PaymentStatus } from '../../data/paymentStatuses'
import './PaymentStatusPage.css'

type Props = Readonly<{
  status: PaymentStatus | 'insufficient-balance'
  method?: 'Fawry' | 'Vodafone Cash' | 'Visa / Mastercard'
  currency?: PaymentCurrency
  refundRequested?: boolean
  reference: string
  amount: number
  paymentDate?: string
  feeType?: string
  difference?: number
  onRetry: () => void
  onChangeMethod: () => void
  onRefund?: () => void
  onSubmitRefund?: () => void
  onCancelRefund?: () => void
  onCheckStatus?: () => void
  onPayDifference?: () => void
}>
function Actions({ children, layout }: Readonly<{ children: ReactNode; layout?: 'stack' | 'full' }>) {
  return <div className={'payment-status-card__actions' + (layout ? ' payment-status-card__actions--' + layout : '')}>{children}</div>
}

export default function PaymentStatusPage(props: Props) {
  const { amount, reference, method = 'Fawry', paymentDate, feeType, onRetry, onChangeMethod, onCheckStatus } = props
  const status = props.status === 'refund' && props.refundRequested ? 'extra-payment' : props.status
  const wallet = method === 'Vodafone Cash'
  const card = method === 'Visa / Mastercard'
  const online = wallet || card
  const currency = props.currency ?? 'EGP'
  const money = (value: number) => formatRegistrationAmount(value, currency)
  const methodRow = { label: 'Payment method', value: method }
  const rows = [
    { label: card ? 'Card number' : wallet ? 'Wallet number' : 'Reference code', value: reference || 'Not entered', strong: !online },
    methodRow,
    { label: status === 'expired' ? 'Amount' : 'Total Payment', value: money(amount) },
  ]
  const review = { tone: 'pending', symbol: 'review', label: 'Under review' } as const
  const error = { tone: 'error', symbol: 'warning' } as const
  const difference = props.difference ?? Math.min(250, amount)
  let content: ReactNode
  switch (status) {
    case 'pending':
      content = <PaymentStatusCard tone="pending" symbol="clock" label="PENDING" title="Payment Under Verification"
        description="Your payment details are awaiting confirmation." rows={rows}>
        <PaymentNotice compact>Verification is usually completed within one business day.</PaymentNotice>
        <Actions><ActionLink label="Check Payment Status" onClick={onCheckStatus} /></Actions>
      </PaymentStatusCard>
      break
    case 'success': {
      const receiptRows = [...rows,
        { label: 'Payment date', value: paymentDate ?? '14 April 2027, 10:42 AM' },
        { label: 'Paid fee type', value: feeType ?? 'conference fees' },
      ]
      content = <PaymentStatusCard tone="success" symbol="check" label="SUCCESS" title="Payment Successful!"
        description="Your payment has been confirmed."
        rows={receiptRows}>
        <Actions layout="stack">
          <ActionLink label="Download Receipt (PDF)" leadingIcon={<Download size={18} aria-hidden="true" />} onClick={() => downloadReceipt(receiptRows)} />
          <ActionLink label="Back to home page" href={homeLink} variant="text" leadingIcon={<ArrowLeft size={22} aria-hidden="true" />} />
        </Actions>
      </PaymentStatusCard>
      break
    }
    case 'expired':
      content = <PaymentStatusCard {...error} label="EXPIRED" variant="expired" title="Payment Code Expired"
        description={`This ${method} reference is no longer valid and cannot accept payment.`} rows={rows}>
        <Actions>
          <ActionLink label="Generate New Code" onClick={onRetry} />
          <ActionLink label="Choose Another Payment Method" variant="outline" onClick={onChangeMethod} />
        </Actions>
      </PaymentStatusCard>
      break
    case 'insufficient-balance':
    case 'canceled': {
      const balance = status === 'insufficient-balance'
      content = <PaymentStatusCard tone="error" symbol="ban" label="FAILED" title={balance ? 'Insufficient Balance' : 'Payment Canceled'}
        description={balance ? 'Your Vodafone Cash wallet does not have enough balance to complete this payment' : 'The payment could not be completed. No verified charge was recorded. Please try again or choose another method.'} rows={rows}>
        {balance && <PaymentNotice compact>No verified charge was recorded. Add money to your wallet and try again, or choose another method.</PaymentNotice>}
        <Actions>
          <ActionLink label="Try Again" onClick={onRetry} />
          <ActionLink label="Change Payment Method" variant="outline" onClick={onChangeMethod} />
        </Actions>
      </PaymentStatusCard>
      break
    }
    case 'late-payment':
      content = <PaymentStatusCard {...review} variant="late" title="Payment Received After Expiry"
        description="We received your payment after expiry and are reviewing it." rows={rows}>
        <PaymentNotice title="Your payment is safe and under review">
          The receipt will be checked against the expired reference. No further payment is needed while the review is open.
        </PaymentNotice>
        <Actions>
          <ActionLink label="Check Status" onClick={onCheckStatus} />
          <ActionLink label="Contact Us" href={contact.href} variant="outline" leadingIcon={<Mail size={22} aria-hidden="true" />} />
        </Actions>
      </PaymentStatusCard>
      break
    case 'extra-payment':
      content = <PaymentStatusCard {...review} title="Extra Payment Received"
        description="You paid twice for the same fee." rows={[
          methodRow,
          { label: online ? 'Primary payment' : 'Primary transaction reference', value: online ? money(amount) : reference },
          { label: online ? 'Extra payment' : 'Extra transaction reference', value: online ? money(amount) : '963 455 7282' },
        ]}>
        <PaymentNotice title="Refund information">
          We received {money(amount * 2)}. Your registration is confirmed.
          {props.refundRequested ? ' Your refund request is under review.' : ` You can request a refund of ${money(amount)}.`}
        </PaymentNotice>
        <Actions layout="full">
          <ActionLink label={props.refundRequested ? 'Refund requested' : 'Refund money'} disabled={props.refundRequested}
            leadingIcon={props.refundRequested && <Check size={18} aria-hidden="true" />} onClick={props.onRefund} />
        </Actions>
      </PaymentStatusCard>
      break
    case 'refund':
      content = <RefundForm amount={amount}
        onSubmit={props.onSubmitRefund} onClose={props.onCancelRefund ?? onChangeMethod} />
      break
    case 'partial-payment':
      content = <PaymentStatusCard {...error} variant="partial" label={card ? 'Error' : 'Under review'} title="Partial Payment Received"
        description="The amount received is less than the order total."
        rows={[methodRow, { label: 'Expected amount', value: money(amount) }, { label: 'Received amount', value: money(amount - difference) }, { label: 'Difference', value: money(difference) }]}>
        <Actions layout="full"><ActionLink label="Pay the difference" onClick={props.onPayDifference} /></Actions>
      </PaymentStatusCard>
      break
    case 'connection-error':
      content = <PaymentStatusCard {...error} label="Error" title="Connection interrupted" variant="connection"
        description={`We couldn’t finish displaying your ${methodRow.value} reference. Your order is still safe.`}>
        <Actions><ActionLink label="Retry" onClick={onRetry} /></Actions>
      </PaymentStatusCard>
      break
  }
  return <PaymentLayout online={online} step={5} statusOnly>{content}</PaymentLayout>
}

function RefundForm({ amount, onSubmit, onClose }: Readonly<{
  amount: number
  onSubmit?: () => void
  onClose: () => void
}>) {
  const [phone, setPhone] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const refundRows = [{ label: 'Refund amount', value: formatRegistrationAmount(amount, 'EGP') }]
  return <PaymentStatusCard tone="pending" symbol="review" label="Refund" title="Confirm refund details"
    description="Check the amount and wallet number before submitting your request." rows={refundRows}>
    <form className="payment-refund-form" onSubmit={event => {
      event.preventDefault()
      if (confirmed && validWalletPhone(phone)) onSubmit?.()
    }}>
      <label htmlFor="refund-phone">Phone number *</label>
      <input id="refund-phone" type="tel" inputMode="tel" autoComplete="off" placeholder="01X XXX XXXX"
        required value={phone} aria-describedby="refund-phone-hint"
        onChange={event => {
          const value = event.target.value
          event.target.setCustomValidity(value && !validWalletPhone(value) ? 'Enter an Egyptian wallet number.' : '')
          setPhone(value)
        }} />
      <p id="refund-phone-hint">Vodafone Cash number to receive the refund on</p>
      <label className="payment-refund-form__confirm">
        <input type="checkbox" required checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
        I confirm these details are correct
      </label>
      <div className="payment-refund-form__actions">
        <ActionLink label="Submit Request" buttonType="submit" />
        <ActionLink label="Cancel" variant="outline" className="payment-refund-form__cancel" onClick={onClose} />
      </div>
    </form>
  </PaymentStatusCard>
}
