import { conferenceTracks } from '../../data/conferenceTracks'
import type { ResearchPaperDetails } from '../../data/paymentFlow'
import PaymentPanel from './PaymentPanel'
import './ResearchPaperInformation.css'

type Props = Readonly<{
  value: ResearchPaperDetails
  feedback: string
  onChange: (value: ResearchPaperDetails) => void
  onVerify: () => void
}>

export default function ResearchPaperInformation({ value, feedback, onChange, onVerify }: Props) {
  function update<K extends keyof ResearchPaperDetails>(field: K, nextValue: ResearchPaperDetails[K]) {
    onChange({ ...value, [field]: nextValue })
  }

  return <PaymentPanel title="Research Paper Information" number="02" divider className="payment-research-paper">
    <div className="payment-research-paper__form">
      <div className="payment-research-paper__fields">
        <label className="payment-research-paper__field" htmlFor="research-paper-id">
          Paper ID *
          <input id="research-paper-id" name="paperId" type="text" placeholder="CMT paper ID" value={value.paperId} onChange={event => update('paperId', event.target.value)} required pattern={'.*\\S.*'} autoComplete="off" />
        </label>
        <label className="payment-research-paper__field" htmlFor="research-paper-title">
          Paper Title *
          <input id="research-paper-title" name="paperTitle" type="text" placeholder="Full accepted paper title" value={value.paperTitle} onChange={event => update('paperTitle', event.target.value)} required pattern={'.*\\S.*'} />
        </label>
        <label className="payment-research-paper__field" htmlFor="research-paper-track">
          Scientific Track *
          <select id="research-paper-track" name="scientificTrack" value={value.scientificTrackId} onChange={event => update('scientificTrackId', event.target.value)} required>
            {conferenceTracks.map(track => <option key={track.id} value={track.id}>{track.title}</option>)}
          </select>
        </label>
        <label className="payment-research-paper__field" htmlFor="research-paper-email">
          Corresponding Author Email *
          <input id="research-paper-email" name="correspondingAuthorEmail" type="email" placeholder="author@university.edu" value={value.correspondingAuthorEmail} onChange={event => update('correspondingAuthorEmail', event.target.value)} required autoComplete="email" />
        </label>
      </div>
      <div className="payment-research-paper__actions">
        <button className="payment-research-paper__verify" type="button" onClick={onVerify}>Verify Paper</button>
        {feedback && <p className="payment-research-paper__feedback" role="status" aria-live="polite">{feedback}</p>}
      </div>
    </div>
  </PaymentPanel>
}
