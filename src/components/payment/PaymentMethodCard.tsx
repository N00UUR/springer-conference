import { Check, X } from 'lucide-react'
import type { PaymentMethod } from '../../data/paymentMethods'
import './PaymentMethodCard.css'

export default function PaymentMethodCard({ method, selected, available, onSelect }: Readonly<{ method: PaymentMethod; selected: boolean; available: boolean; onSelect: () => void }>) {
  return <label className="payment-method-card" data-selected={selected} data-available={available}>
    <span className="payment-method-card__top">
      <img className="payment-method-card__logo" src={method.logo} alt={`${method.name} logo`} />
      <input type="radio" name="payment-method" value={method.id} checked={selected} disabled={!available} onChange={onSelect} aria-label={method.name} />
      <span className="payment-method-card__check" aria-hidden="true">{selected && <Check size={14} strokeWidth={3} />}</span>
    </span>
    <span className="payment-method-card__region">{method.region}</span>
    <span className="payment-method-card__name">{method.name}</span>
    <span className="payment-method-card__description">{method.description}</span>
    <span className="payment-method-card__availability">{available ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}{available ? 'Available for your registration' : 'Not available for your registration'}</span>
  </label>
}
