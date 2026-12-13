import ProgramLayout from '../../components/program/ProgramLayout'
import QuickFacts from '../../components/conference/QuickFacts'
import CallToAction from '../../components/conference/CallToAction'
import AttendanceOptions from '../../components/conference/AttendanceOptions'
import AccommodationInfo from '../../components/conference/AccommodationInfo'
import ActionLink from '../../components/ui/ActionLink'
import { conferenceContacts } from '../../data/conferenceContacts'
import { venueDetails } from '../../data/programLocation'
import check from '../../assets/icons/about/check-all.svg'
import contactEmailIcon from '../../assets/icons/program/contact-email.svg'
import './LocationPage.css'

export default function LocationPage() {
  const email = conferenceContacts.find(contact => contact.icon === 'email')?.href
  return (
    <ProgramLayout title="Conference Location" description={`Join us at Creativa Damanhour, Damanhour University, for a conference connecting researchers, students, and industry.`}>
      <div className="page-container program-page__content location-page__content">
        <section className="location-page__overview" aria-label="Venue information">
          <div className="location-page__venues">
            {venueDetails.locations.map(({ name, logoUrl, mapUrl }, index) => (
              <article key={name} className="location-page__venue" aria-label={name}>
                <p className="location-page__number">Location {index + 1}</p>
                <header>
                  {logoUrl && <img src={logoUrl} alt="" width={124} height={124} />}
                  <div><h2>{name}</h2><p>{venueDetails.affiliation}</p></div>
                </header>
                <ActionLink label="View Location On Map" href={mapUrl} openInNewTab arrow />
              </article>
            ))}
          </div>
          <QuickFacts />
          <div className="location-page__expect">
            <p className="location-page__label">What to expect over two days</p>
            <ul className="location-page__activities">{venueDetails.activities.map(activity => <li key={activity.id}><img src={check} alt="" width={24} height={24} /><span><strong>{activity.title}</strong> {activity.detail}</span></li>)}</ul>
          </div>
        </section>
        <section aria-labelledby="attendance-title">
          <h2 id="attendance-title" className="location-page__section-title">Attendance ways</h2>
          <AttendanceOptions />
          <AccommodationInfo />
        </section>
      </div>
      <CallToAction className="program-page__cta" title="Questions about travel or accommodation?" description="Get in touch and we will help."><ActionLink label="Contact Us" href={email} leadingIcon={<img src={contactEmailIcon} alt="" width={24} height={24} />} /></CallToAction>
    </ProgramLayout>
  )
}
