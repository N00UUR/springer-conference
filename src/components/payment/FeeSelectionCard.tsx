import { Check } from 'lucide-react'
import type { RegistrationFee } from '../../data/registrationFees'
import type { PaymentCurrency } from '../../data/paymentFlow'
import { PaymentAmount, PaymentFeeIcon } from './PaymentFeeVisual'
import './FeeSelectionCard.css'

export default function FeeSelectionCard({ fee, currency, selected, onChange }: Readonly<{ fee: RegistrationFee; currency: PaymentCurrency; selected: boolean; onChange: (selected: boolean) => void }>) {
  return <label className="payment-choice" data-selected={selected}>
    <span className="payment-choice__top">
      <PaymentFeeIcon id={fee.id} />
      <input type="checkbox" checked={selected} onChange={event => onChange(event.target.checked)} aria-label={fee.name} />
      <span className="payment-choice__check" aria-hidden="true">{selected && <Check size={14} strokeWidth={3} />}</span>
    </span>
    <span className="payment-choice__eyebrow">{fee.id === 'publication' ? 'FOR ACCEPTED PAPER' : 'FOR ATTENDEES'}</span>
    <span className="payment-choice__name">{fee.name}</span>
    <span className="payment-choice__detail">{fee.detail}</span>
    <PaymentAmount amount={fee.amounts[currency]} currency={currency} />
  </label>
}
