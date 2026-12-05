import { useState } from 'react'
import { UserRound } from 'lucide-react'
import type { CommitteeMember } from '../../data/conferenceCommittees'
import ActionLink from '../ui/ActionLink'
import './MemberCard.css'

export default function MemberCard({ member }: Readonly<{ member: CommitteeMember }>) {
  const [failedImage, setFailedImage] = useState<string>()
  const showImage = member.imageUrl && failedImage !== member.imageUrl
  return (
    <article className="member-card">
      <div className="member-card__identity">
        {showImage ? (
          <img className="member-card__avatar" src={member.imageUrl} alt="" width={74} height={74} loading="lazy" onError={() => setFailedImage(member.imageUrl)} />
        ) : (
          <span className="member-card__avatar member-card__placeholder" aria-hidden="true"><UserRound size={32} /></span>
        )}
        <div className="member-card__details">
          <p className="member-card__name">{member.name}</p>
          {member.role && <p className="member-card__affiliation">{member.role}</p>}
          <p className="member-card__affiliation">{member.affiliation}</p>
          {member.country && <p className="member-card__affiliation">{member.country}</p>}
          {member.qualification && <p className="member-card__affiliation">{member.qualification}</p>}
        </div>
      </div>
      {(member.researchArea || member.biography) && (
        <div className="member-card__bio">
          <div>
            {member.researchArea && <p><strong>Research interests</strong> · {member.researchArea}</p>}
            {member.biography && (
              <details>
                <summary>Biography</summary>
                <p>{member.biography}</p>
              </details>
            )}
          </div>
        </div>
      )}
      {member.profiles && member.profiles.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-2">
          {member.profiles.map(profile => (
            <ActionLink key={profile.url} label={profile.label} href={profile.url} variant="outline" arrow className="member-card__link" />
          ))}
        </div>
      )}
    </article>
  )
}
