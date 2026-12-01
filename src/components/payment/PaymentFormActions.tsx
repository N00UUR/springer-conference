import { paymentRoutes } from '../../data/conferenceLinks'
import './PaymentTransfer.css'

export default function PaymentFormActions({ onBack, onCancel }: Readonly<{ onBack: () => void; onCancel: () => void }>) {
  return <div className="payment-form-actions">
    <a href={paymentRoutes.method} onClick={event => { event.preventDefault(); onBack() }}>Back to Payment Methods</a>
    <button className="action-link payment-transfer__cancel" type="button" onClick={onCancel}>Cancel Payment</button>
  </div>
}
