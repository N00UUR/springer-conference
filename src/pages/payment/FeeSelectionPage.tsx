import { useRef, useState, type FormEvent } from 'react'
import ActionLink from '../../components/ui/ActionLink'
import PaymentLayout from '../../components/payment/PaymentLayout'
import FeeSelectionCard from '../../components/payment/FeeSelectionCard'
import ResearchPaperInformation from '../../components/payment/ResearchPaperInformation'
import { PaymentAmount } from '../../components/payment/PaymentFeeVisual'
import { registrationFees } from '../../data/registrationFees'
import { getPaymentTotal, type PaymentCurrency, type ResearchPaperDetails } from '../../data/paymentFlow'
import './FeeSelectionPage.css'

type Props = Readonly<{
  currency: PaymentCurrency
  selectedIds: readonly string[]
  paperDetails: ResearchPaperDetails
  onChange: (ids: string[]) => void
  onPaperDetailsChange: (details: ResearchPaperDetails) => void
  onContinue: () => void
}>

export default function FeeSelectionPage({ currency, selectedIds, paperDetails, onChange, onPaperDetailsChange, onContinue }: Props) {
  const formRef = useRef<HTMLFormElement>(null)
  const [paperFeedback, setPaperFeedback] = useState('')
  const publicationSelected = selectedIds.includes('publication')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (selectedIds.length) onContinue()
  }

  function verifyPaper() {
    const isValid = formRef.current?.reportValidity() ?? false
    setPaperFeedback(isValid
      ? 'Paper details are complete.'
      : 'Please complete all required paper information.')
  }

  function updatePaperDetails(details: ResearchPaperDetails) {
    onPaperDetailsChange(details)
    setPaperFeedback('')
  }

  return <PaymentLayout step={2} title="Select What You Want to Pay For" description="Choose one or both conference fees. Your total updates automatically.">
    <form ref={formRef} className="payment-selection" onSubmit={submit}>
      <div className="payment-selection__grid">
        {registrationFees.map(fee => <FeeSelectionCard key={fee.id} fee={fee} currency={currency} selected={selectedIds.includes(fee.id)} onChange={checked => onChange(checked ? [...selectedIds, fee.id] : selectedIds.filter(id => id !== fee.id))} />)}
      </div>
      {publicationSelected && <ResearchPaperInformation value={paperDetails} feedback={paperFeedback} onChange={updatePaperDetails} onVerify={verifyPaper} />}
      <div className="payment-selection__total">
        <div className="payment-selection__amount" aria-live="polite"><span>Total amount</span><PaymentAmount amount={getPaymentTotal(selectedIds, currency)} currency={currency} /></div>
        <ActionLink label="Continue" buttonType="submit" disabled={!selectedIds.length} arrow />
      </div>
    </form>
  </PaymentLayout>
}
