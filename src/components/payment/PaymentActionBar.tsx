import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { PaymentAmount } from './PaymentFeeVisual'
import type { PaymentCurrency } from '../../data/paymentFlow'
import './PaymentActionBar.css'

export default function PaymentActionBar({ amount, currency, backHref, backLabel = 'Back', backArrow = false, onBack, children }: Readonly<{ amount: number; currency: PaymentCurrency; backHref: string; backLabel?: string; backArrow?: boolean; onBack?: () => void; children: ReactNode }>) {
  return <div className="payment-action-bar">
    <a href={backHref} onClick={onBack} className="payment-action-bar__back">{backArrow && <ArrowLeft size={20} aria-hidden="true" />}{backLabel}</a>
    <div className="payment-action-bar__amount"><span>Total amount</span><PaymentAmount amount={amount} currency={currency} /></div>
    <div className="payment-action-bar__actions">{children}</div>
  </div>
}
