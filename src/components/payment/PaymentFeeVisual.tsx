import publicationIcon from '../../assets/icons/authors/anonymize-paper.svg'
import participationIcon from '../../assets/icons/registration/participation-fee.svg'
import { formatPaymentNumber, type PaymentCurrency } from '../../data/paymentFlow'
import './PaymentFeeVisual.css'
export function PaymentFeeIcon({ id }: Readonly<{ id: string }>) {
  return <span className="payment-fee-icon"><img src={id === 'publication' ? publicationIcon : participationIcon} alt="" /></span>
}
export function PaymentAmount({ amount, currency }: Readonly<{ amount: number; currency: PaymentCurrency }>) {
  return <span className="payment-amount"><strong>{formatPaymentNumber(amount)}</strong><span>{currency}</span></span>
}
