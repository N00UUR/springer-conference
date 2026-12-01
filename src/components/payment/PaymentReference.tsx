import { useRef, useState } from 'react'
import { Check, Clock, Copy } from 'lucide-react'
import PaymentPanel from './PaymentPanel'
import { formatPaymentCountdown } from '../../hooks/usePaymentCountdown'
import './PaymentTransfer.css'

type ReferenceProps = Readonly<{ label: string; value: string; remaining: number; copyLabel: string; keepCopyLabel?: boolean }>

export default function PaymentReference({ label, value, remaining, copyLabel, keepCopyLabel = false }: ReferenceProps) {
  const code = useRef<HTMLParagraphElement>(null)
  const [feedback, setFeedback] = useState<'idle' | 'copied' | 'error'>('idle')
  async function copy() {
    try {
      await navigator.clipboard.writeText(value.replace(/\s/g, ''))
      setFeedback('copied')
    } catch {
      setFeedback('error')
      if (keepCopyLabel && code.current) {
        const selection = window.getSelection()
        const range = document.createRange()
        range.selectNodeContents(code.current)
        selection?.removeAllRanges()
        selection?.addRange(range)
      }
    }
  }
  return <section className="payment-reference" aria-label={label}>
    <p className="payment-reference__label">{label.toUpperCase()}</p>
    <p ref={code} className="payment-reference__code">{value}</p>
    <button type="button" className="payment-reference__copy" onClick={copy} disabled={!remaining}>
      {feedback === 'copied' ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      {feedback === 'copied' && !keepCopyLabel ? 'Reference Copied' : copyLabel}
    </button>
    <span role="status" className={feedback === 'error' && !keepCopyLabel ? undefined : 'sr-only'}>
      {feedback === 'error' && 'Copy unavailable. Select the reference above and copy it manually.'}
      {feedback === 'copied' && 'Reference copied to clipboard.'}
    </span>
    <div className="payment-reference__expiry">
      <Clock size={18} aria-hidden="true" /><span>Code expires in</span><strong>{formatPaymentCountdown(remaining)}</strong>
    </div>
  </section>
}

export function PaymentInstructions({ steps }: Readonly<{ steps: readonly string[] }>) {
  return <PaymentPanel title="How to pay" shadow className="payment-transfer__instructions">
    <ol>{steps.map((step, index) => <li key={step}>
      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}–</span>{step}
    </li>)}</ol>
  </PaymentPanel>
}
