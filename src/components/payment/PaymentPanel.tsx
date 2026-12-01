import type { ReactNode } from 'react'
import { PencilLine } from 'lucide-react'
import './PaymentPanel.css'

type Props = Readonly<{ title: string; children: ReactNode; editHref?: string; editLabel?: string; number?: string; note?: string; shadow?: boolean; divider?: boolean; className?: string }>
export default function PaymentPanel({ title, children, editHref, editLabel, number, note, shadow, divider, className }: Props) {
  return <section className={['payment-panel', shadow && 'payment-panel--shadow', className].filter(Boolean).join(' ')}>
    <header className={`payment-panel__header${divider ? ' payment-panel__header--divider' : ''}`}>
      <h2>{number && <span className="payment-panel__number" aria-hidden="true">{number}</span>}{title}</h2>
      {note && <p>{note}</p>}
      {editHref && <a className="payment-panel__edit" href={editHref} aria-label={editLabel}><PencilLine size={24} strokeWidth={1.5} aria-hidden="true" />Edit selection</a>}
    </header>
    {children}
  </section>
}
