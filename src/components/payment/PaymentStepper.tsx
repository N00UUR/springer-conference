import { Check } from 'lucide-react'
import { paymentSteps } from '../../data/paymentFlow'
import './PaymentStepper.css'

export default function PaymentStepper({ step }: Readonly<{ step: number }>) {
  return <ol className="payment-stepper" aria-label="Payment progress">
    {paymentSteps.map(({ label }, index) => {
      const number = index + 1
      return <li key={label} data-state={number < step ? 'completed' : number === step ? 'current' : 'upcoming'} aria-current={number === step ? 'step' : undefined}>
        <span className="payment-stepper__number" aria-hidden="true">{number < step ? <Check size={16} strokeWidth={1.5} /> : String(number).padStart(2, '0')}</span>
        <span className="payment-stepper__label">{label}</span>
      </li>
    })}
  </ol>
}
