import type { FormEvent } from 'react'
import ActionLink from '../../components/ui/ActionLink'
import PaymentLayout from '../../components/payment/PaymentLayout'
import PaymentPanel from '../../components/payment/PaymentPanel'
import PaymentNotice from '../../components/payment/PaymentNotice'
import AttendanceOptions from '../../components/conference/AttendanceOptions'
import AccommodationInfo from '../../components/conference/AccommodationInfo'
import { getCurrency, type Participant } from '../../data/paymentFlow'
import { paymentCountries } from '../../data/paymentCountries'
import './PaymentRegistrationPage.css'

const fields = [
  { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'e.g. Dr. Salma Hassan', autoComplete: 'name' },
  { name: 'email', label: 'Email Address', type: 'email', placeholder: 'name@university.edu', autoComplete: 'email' },
  { name: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+20 1XX XXX XXXX', autoComplete: 'tel' },
  { name: 'university', label: 'University', type: 'text', placeholder: 'e.g. Damanhour', autoComplete: 'organization' },
] as const

type Props = Readonly<{ participant: Participant; onChange: (participant: Participant) => void; onContinue: () => void }>
export default function PaymentRegistrationPage({ participant, onChange, onContinue }: Props) {
  function update<K extends keyof Participant>(name: K, value: Participant[K]) { onChange({ ...participant, [name]: value }) }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (fields.some(field => !participant[field.name].trim()) || !participant.attendanceMode) return
    onContinue()
  }
  return <PaymentLayout step={1} title="Complete Your Payment" description="Welcome. Start by entering your details and we’ll automatically set the correct payment currency.">
    <PaymentPanel title="Participant information" number="01" note="Fields marked with * are required." shadow divider className="payment-registration">
      <form className="payment-registration__form" onSubmit={submit}>
        <div className="payment-registration__fields">
          {fields.map(field => <label key={field.name} className="payment-field">{field.label} *
            <input name={field.name} type={field.type} placeholder={field.placeholder} autoComplete={field.autoComplete} value={participant[field.name]} onChange={event => update(field.name, event.target.value)} required pattern={field.type !== 'email' ? '.*\\S.*' : undefined} />
          </label>)}
          <label className="payment-field">Country *
            <select name="country" autoComplete="country" value={participant.country} onChange={event => update('country', event.target.value)} required>
              {paymentCountries.map(country => <option key={country.code} value={country.code}>{country.name}</option>)}
            </select>
          </label>
          <label className="payment-field">Nationality
            <input name="nationality" value={participant.nationality} onChange={event => update('nationality', event.target.value)} placeholder="Egyptian" />
          </label>
        </div>
        <fieldset className="payment-registration__attendance" aria-describedby="payment-registration-attendance-help">
          <legend>How will you attend?</legend>
          <p id="payment-registration-attendance-help">Select one attendance mode. Pricing remains unchanged.</p>
          <AttendanceOptions
            variant="select"
            value={participant.attendanceMode}
            onChange={value => update('attendanceMode', value)}
          />
        </fieldset>
        <AccommodationInfo
          variant="selection"
          checked={participant.needsAccommodation}
          onChange={checked => update('needsAccommodation', checked)}
        />
        <PaymentNotice title={`Payment currency: ${getCurrency(participant.country)}`}>Based on your selected country. Participants in Egypt pay in EGP; international participants pay in USD.</PaymentNotice>
        <div className="payment-registration__actions">
          <p>Your information is used only for conference registration.</p>
          <ActionLink label="Continue" arrow buttonType="submit" />
        </div>
      </form>
    </PaymentPanel>
  </PaymentLayout>
}
