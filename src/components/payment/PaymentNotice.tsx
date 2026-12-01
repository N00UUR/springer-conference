import type { ReactNode } from 'react'
import './PaymentNotice.css'
export default function PaymentNotice({ title, children, compact = false }: Readonly<{ title?: string; children?: ReactNode; compact?: boolean }>) {
  return <div className={`payment-notice${compact ? ' payment-notice--compact' : ''}`}>
    <div className="payment-notice__heading"><svg width={compact ? 20 : 24} height={compact ? 20 : 24} viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 2h8l6 6v8l-6 6H8l-6-6V8z"/><path stroke="white" strokeWidth="2" strokeLinecap="round" d="M12 7v6"/><circle fill="white" cx="12" cy="17" r="1"/></svg>{title ? <strong>{title}</strong> : children}</div>
    {title && children && <p>{children}</p>}
  </div>
}
