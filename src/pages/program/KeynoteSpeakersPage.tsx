import ProgramLayout from '../../components/program/ProgramLayout'
import SpeakerCard from '../../components/program/SpeakerCard'
import CallToAction from '../../components/conference/CallToAction'
import ActionLink from '../../components/ui/ActionLink'
import useDirectory from '../../hooks/useDirectory'
import { registration } from '../../data/conferenceLinks'
import { loadKeynoteSpeakers } from '../../data/keynoteSpeakers'
import './KeynoteSpeakersPage.css'

export default function KeynoteSpeakersPage() {
  const { directory, retry } = useDirectory(loadKeynoteSpeakers)

  return (
    <ProgramLayout
      title="Keynote Speakers"
      description="Our keynote speakers bring perspectives from academia and industry on the latest advances in intelligent computing and digital innovation."
    >
      <section className="page-container program-page__content keynote-page" aria-label="Keynote speaker profiles">
        {directory.status === 'loading' && <p role="status">Loading keynote speakers…</p>}
        {directory.status === 'error' && (
          <div className="keynote-page__empty">
            <p role="alert">The keynote speaker directory could not be loaded.</p>
            <ActionLink label="Try again" variant="outline" onClick={retry} />
          </div>
        )}
        {directory.status === 'ready' && (
          directory.records.length ? (
            <ul className="keynote-page__list">
              {directory.records.map((speaker, index) => (
                <li key={speaker.id}><SpeakerCard speaker={speaker} index={index} /></li>
              ))}
            </ul>
          ) : <p className="keynote-page__empty">Keynote speakers will be announced soon.</p>
        )}
      </section>
      <CallToAction
        className="program-page__cta"
        title="Ready to join the conversation?"
        description="Register to attend the keynote sessions."
      >
        <ActionLink label="Participate Now" href={registration.href} />
      </CallToAction>
    </ProgramLayout>
  )
}
