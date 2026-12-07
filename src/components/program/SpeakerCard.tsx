import type { KeynoteSpeaker } from '../../data/keynoteSpeakers'
import PersonPortrait from '../conference/PersonPortrait'
import ActionLink from '../ui/ActionLink'
import './SpeakerCard.css'

export default function SpeakerCard({ speaker, index }: Readonly<{ speaker: KeynoteSpeaker; index: number }>) {
  return (
    <article className="speaker-card">
      <div className="speaker-card__portrait">
        <PersonPortrait
          imageUrl={speaker.imageUrl}
          className="speaker-card__photo"
          placeholderClassName="speaker-card__placeholder"
          width={274}
          height={223}
          iconSize={40}
        />
      </div>
      <div className="speaker-card__copy">
        <header className="speaker-card__identity">
          <div className="speaker-card__label"><span aria-hidden="true">{String(index + 1).padStart(2, '0')}–</span> KEYNOTE SPEAKER</div>
          <h2>{speaker.name}</h2>
          <p className="speaker-card__role">{speaker.role}</p>
          <p className="speaker-card__affiliation">{speaker.affiliation}</p>
          <p className="speaker-card__affiliation"><strong>Keynote talk:</strong> {speaker.talkTitle}</p>
        </header>
        {speaker.bio.map(paragraph => <p className="speaker-card__bio" key={paragraph}>{paragraph}</p>)}
        {speaker.profiles.map(profile => (
          <ActionLink
            key={profile.url}
            label={profile.label === 'Google Scholar' ? 'View Scholar Profile' : profile.label}
            href={profile.url}
            openInNewTab
            variant="outline"
            arrow
            className="speaker-card__link"
          />
        ))}
      </div>
    </article>
  )
}
