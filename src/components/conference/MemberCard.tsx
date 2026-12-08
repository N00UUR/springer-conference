import { preferredAcademicProfile } from '../../data/peopleDirectory'
import MemberBiography from './MemberBiography'
import PersonPortrait from './PersonPortrait'
import type { CommitteeMember } from '../../data/conferenceCommittees'
import ActionLink from '../ui/ActionLink'
import './MemberCard.css'

type MemberCardProps = Readonly<{
  member: CommitteeMember
  groupCommitteeName?: string
}>

export default function MemberCard({ member, groupCommitteeName }: MemberCardProps) {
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
  const profile = preferredAcademicProfile(member.profiles)
  let biography = member.biography
  if (groupCommitteeName && biography) {
    const membership = `Member of the ${groupCommitteeName} of DICICDI 2027.`
    const membershipSuffix = ` and serves on the ${groupCommitteeName}.`
    if (biography === membership) biography = undefined
    else if (biography.endsWith(membershipSuffix)) {
      biography = biography.slice(0, -membershipSuffix.length) + '.'
    }
  }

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
          {member.role && member.role !== groupCommitteeName && <p className="member-card__affiliation">{member.role}</p>}
          {institution && <p className="member-card__affiliation">{institution}</p>}
          {member.track && <p className="member-card__affiliation">{member.track}</p>}
          {member.qualification && <p className="member-card__affiliation">{member.qualification}</p>}
        </div>
      </div>
      {biography && <p className="member-card__bio">{biography}</p>}
      {member.fullBiography && (
        <MemberBiography name={member.name} text={member.fullBiography} />
      )}
      {profile && (
        <div className="member-card__profiles">
          <ActionLink
            label={`View ${profile.label} Profile`}
            href={profile.url}
            openInNewTab
            variant="outline"
            arrow
            className="member-card__link"
          />
        </div>
      )}
    </article>
  )
}
