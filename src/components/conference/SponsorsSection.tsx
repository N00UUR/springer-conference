import { loadConferenceSponsors } from '../../data/conferenceSponsors'
import useDirectory from '../../hooks/useDirectory'
import ActionLink from '../ui/ActionLink'
import PartnerLogo from './PartnerLogo'

export default function SponsorsSection() {
  const { directory, retry } = useDirectory(loadConferenceSponsors)

  if (directory.status === 'ready' && directory.records.length === 0) return null

  return (
    <section aria-labelledby="sponsor-heading">
      <h2 id="sponsor-heading" className="partners-page__center">Our Sponsors</h2>
      {directory.status === 'loading' && <p role="status">Loading sponsors…</p>}
      {directory.status === 'error' && (
        <div>
          <p role="alert">Conference sponsors could not be loaded.</p>
          <ActionLink label="Try again" onClick={retry} variant="outline" />
        </div>
      )}
      {directory.status === 'ready' && (
        <ul className="partners-page__logos">
          {directory.records.map(sponsor => (
            <PartnerLogo
              key={sponsor.id}
              name={sponsor.name}
              href={sponsor.website}
              logoUrl={sponsor.logoPath ? import.meta.env.BASE_URL + sponsor.logoPath : undefined}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
