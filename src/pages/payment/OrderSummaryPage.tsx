import PaymentLayout from '../../components/payment/PaymentLayout'
import PaymentPanel from '../../components/payment/PaymentPanel'
import PaymentSummary from '../../components/payment/PaymentSummary'
import { PaymentFeeIcon } from '../../components/payment/PaymentFeeVisual'
import ActionLink from '../../components/ui/ActionLink'
import { getSelectedFees, type Participant, type PaymentCurrency, type ResearchPaperDetails } from '../../data/paymentFlow'
import { attendanceOptions } from '../../data/programLocation'
import { conferenceTracks } from '../../data/conferenceTracks'
import { formatRegistrationAmount } from '../../data/registrationFees'
import { getCountryName } from '../../data/paymentCountries'
import { paymentRoutes } from '../../data/conferenceLinks'
import './OrderSummaryPage.css'

type Props = Readonly<{
  participant: Participant
  selectedIds: readonly string[]
  paperDetails: ResearchPaperDetails
  currency: PaymentCurrency
  alreadyPaid: number
}>
function Details({ items }: Readonly<{ items: readonly { label: string; value: string }[] }>) {
  return <dl className="payment-details">{items.map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value || 'Not provided'}</dd></div>)}</dl>
}
export default function OrderSummaryPage({ participant, selectedIds, paperDetails, currency, alreadyPaid }: Props) {
  const fees = [...getSelectedFees(selectedIds)].sort((a, b) => Number(b.id === 'participation') - Number(a.id === 'participation'))
  const attendance = attendanceOptions.find(option => option.id === participant.attendanceMode)
  const scientificTrack = conferenceTracks.find(track => track.id === paperDetails.scientificTrackId)?.title ?? ''
  return <PaymentLayout step={3} title="Review Your Payment" description="Confirm your details and selected fees before choosing a payment method.">
    <div className="payment-order">
      <div className="payment-order__main">
        <PaymentPanel title="Selected fees" editHref={alreadyPaid ? undefined : paymentRoutes.fees} editLabel="Edit selected fees" divider>
          <ul className="payment-order__fees">{fees.map(fee => <li key={fee.id}><PaymentFeeIcon id={fee.id} /><div><h3>{fee.name}</h3><p>{fee.detail}</p></div><span>{formatRegistrationAmount(fee.amounts[currency], currency)}</span></li>)}</ul>
        </PaymentPanel>
        <PaymentPanel title="Participant information" editHref={alreadyPaid ? undefined : paymentRoutes.registration} editLabel="Edit participant information" shadow>
          <Details items={[{ label: 'Full name', value: participant.fullName }, { label: 'Email', value: participant.email }, { label: 'Institution', value: participant.university }, { label: 'Country', value: getCountryName(participant.country) }]} />
        </PaymentPanel>
        <PaymentPanel title="Attendance" editHref={alreadyPaid ? undefined : paymentRoutes.registration} editLabel="Edit attendance" shadow>
          <Details items={[
            { label: 'Attendance mode', value: attendance?.title ?? '' },
            { label: 'Accommodation', value: participant.needsAccommodation ? 'Requested' : 'Not requested' },
          ]} />
        </PaymentPanel>
        {selectedIds.includes('publication') && <PaymentPanel title="Paper information" className="payment-order__paper"><Details items={[{ label: 'Paper ID', value: paperDetails.paperId }, { label: 'Paper title', value: paperDetails.paperTitle }, { label: 'Scientific track', value: scientificTrack }, { label: 'Corresponding author email', value: paperDetails.correspondingAuthorEmail }]} /></PaymentPanel>}
      </div>
      <PaymentSummary ids={selectedIds} currency={currency} alreadyPaid={alreadyPaid} />
      <div className="payment-order__action"><ActionLink label="Continue to Payment" href={paymentRoutes.method} arrow /></div>
    </div>
  </PaymentLayout>
}
