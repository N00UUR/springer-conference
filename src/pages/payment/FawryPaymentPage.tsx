import PaymentLayout from '../../components/payment/PaymentLayout'
import PaymentReference, { PaymentInstructions } from '../../components/payment/PaymentReference'
import { usePaymentCountdown } from '../../hooks/usePaymentCountdown'
import PaymentNotice from '../../components/payment/PaymentNotice'
import PaymentSummary from '../../components/payment/PaymentSummary'
import PaymentActionBar from '../../components/payment/PaymentActionBar'
import { getPaymentTotal, formatPaymentNumber, type PaymentCurrency } from '../../data/paymentFlow'
import type { FawryPreview } from '../../data/paymentMethods'
import { paymentRoutes } from '../../data/conferenceLinks'

type Props = Readonly<{
  currency: PaymentCurrency
  selectedIds: readonly string[]
  alreadyPaid?: number
  preview: FawryPreview
  onCheckStatus: () => void
  onCancel: () => void
  onExpired: () => void
}>

export default function FawryPaymentPage({ currency, selectedIds, preview, alreadyPaid = 0, onCheckStatus, onCancel, onExpired }: Props) {
  const remaining = usePaymentCountdown(preview.expiresAt, onExpired)
  const expired = remaining === 0
  const amount = getPaymentTotal(selectedIds, currency) - alreadyPaid
  const instructions = [
    'Copy your Fawry reference number.',
    `Review the amount due: ${formatPaymentNumber(amount)} ${currency}.`,
    'Select “Check Payment Status” to continue.',
  ]

  return <PaymentLayout step={5} title="Complete Your Fawry Payment" description="Use this sample reference to try the Fawry payment steps. No transfer is needed.">
    <div className="payment-transfer">
      <div className="payment-transfer__grid">
        <div className="payment-transfer__main">
          <PaymentReference label="Fawry reference code" value={preview.reference} remaining={remaining} copyLabel="Copy Reference Code" />
          <PaymentInstructions steps={instructions} />
        </div>
        <PaymentSummary ids={selectedIds} currency={currency} alreadyPaid={alreadyPaid} />
      </div>
      <div className="payment-transfer__notice">
        <PaymentNotice title="Waiting for payment" />
      </div>
      <PaymentActionBar amount={amount} currency={currency} backHref={paymentRoutes.method} backLabel="Back to Payment Methods" backArrow>
        <button type="button" className="action-link payment-transfer__cancel" onClick={onCancel}>Cancel Payment</button>
        <button type="button" className="action-link action-link--primary payment-transfer__check" disabled={expired} onClick={onCheckStatus}>Check Payment Status</button>
      </PaymentActionBar>
    </div>
  </PaymentLayout>
}
