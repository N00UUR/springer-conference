import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import pendingIcon from '../../assets/icons/payment/status-pending.svg'
import successIcon from '../../assets/icons/payment/status-success.svg'
import canceledIcon from '../../assets/icons/payment/status-canceled.svg'
import warningIcon from '../../assets/icons/payment/status-warning.svg'
import reviewIcon from '../../assets/icons/payment/status-review.svg'
import walletLogo from '../../assets/logos/payment/vodafone-cash.png'
import './PaymentStatusCard.css'

export type StatusTone = 'pending' | 'success' | 'error'
export type StatusSymbol = 'clock' | 'check' | 'ban' | 'warning' | 'review' | 'wallet' | 'lock'
export type StatusRow = Readonly<{ label: string; value: string; strong?: boolean }>
const symbols = { clock: pendingIcon, check: successIcon, ban: canceledIcon, warning: warningIcon, review: reviewIcon, wallet: walletLogo }

export default function PaymentStatusCard({ tone, symbol, label, title, description, rows, children, variant = 'default' }: Readonly<{
  tone: StatusTone; symbol: StatusSymbol; label: string; title: string; description: string; rows?: readonly StatusRow[]; children?: ReactNode; variant?: 'default' | 'connection' | 'expired' | 'late' | 'partial'
}>) {
  return <section className={`payment-status-card payment-status-card--${tone} payment-status-card--${variant} payment-status-card--${symbol}`} aria-labelledby="payment-status-title">
    <header className="payment-status-card__header">
      {symbol === 'wallet'
        ? <img className="wallet-brand" src={symbols.wallet} alt="Vodafone Cash" />
        : <span className="payment-status-card__icon">{symbol === 'lock' ? <Lock size={28} aria-hidden="true" /> : <img src={symbols[symbol]} alt="" />}</span>}
      <p className="payment-status-card__label">{label}</p>
      <h1 id="payment-status-title">{title}</h1>
      <p className="payment-status-card__description">{description}</p>
    </header>
    {rows && <dl className="payment-status-card__details">{rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd className={row.strong ? 'payment-status-card__strong' : undefined}>{row.value}</dd></div>)}</dl>}
    {children}
  </section>
}
