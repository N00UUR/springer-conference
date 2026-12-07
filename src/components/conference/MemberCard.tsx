import MemberBiography from './MemberBiography'
import PersonPortrait from './PersonPortrait'
import type { CommitteeMember } from '../../data/conferenceCommittees'
import ActionLink from '../ui/ActionLink'
import './MemberCard.css'

const profileLabels: Record<string, string> = {
  'Google Scholar': 'View Google Scholar Profile',
  'University profile': 'View University Profile',
  Scopus: 'View Scopus Profile',
}

export default function MemberCard({ member }: Readonly<{ member: CommitteeMember }>) {
  const affiliation = member.affiliation?.replace(/[.,\s]+$/, '')
  const showCountry = member.country && !affiliation?.toLowerCase().endsWith(member.country.toLowerCase())
  const institution = [affiliation, showCountry ? member.country : undefined].filter(Boolean).join(', ')
  const nameParts = member.name.trim()
    .replace(/^(?:(?:Prof(?:essor)?|Dr|Asst|Assist(?:ant)?|Assoc(?:iate)?|Ass|Eng)\.?\s+)+/i, '')
    .split(/\s+/)
  const firstName = nameParts[0]
  const lastName = nameParts.at(-1) ?? firstName
  const initials = (nameParts.length > 1
    ? firstName.charAt(0) + lastName.charAt(0)
    : firstName.slice(0, 2)).toUpperCase()
  const profiles = member.profiles ?? []

  return (
    <article className="member-card">
      <div className="member-card__identity">
        <PersonPortrait
          imageUrl={member.imageUrl}
          className="member-card__avatar"
          placeholderClassName="member-card__placeholder"
          width={64}
          height={64}
          iconSize={26}
          fallbackText={initials}
        />
        <div className="member-card__details">
          <p className="member-card__name">{member.name}</p>
          {member.role && <p className="member-card__affiliation">{member.role}</p>}
          {institution && <p className="member-card__affiliation">{institution}</p>}
          {member.track && <p className="member-card__affiliation">{member.track}</p>}
          {member.qualification && <p className="member-card__affiliation">{member.qualification}</p>}
        </div>
      </div>
      {member.biography && <p className="member-card__bio">{member.biography}</p>}
      {member.fullBiography && (
        <MemberBiography name={member.name} text={member.fullBiography} />
      )}
      {profiles.length > 0 && (
        <div className="member-card__profiles">
          {profiles.map(({ label, url }) => (
            <ActionLink
              key={url}
              label={profileLabels[label] ?? `View ${label}`}
              href={url}
              openInNewTab
              variant="outline"
              arrow
              className="member-card__link"
            />
          ))}
        </div>
      )}
    </article>
  )
}
