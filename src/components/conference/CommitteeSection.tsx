import type { Committee } from '../../data/conferenceCommittees'
import '../ui/SectionHeading.css'
import MemberCard from './MemberCard'
import './CommitteeSection.css'

export default function CommitteeSection({ committee }: Readonly<{ committee: Committee }>) {
  const titleId = `committee-${committee.id}`
  const layout = committee.id === 'general' ? 'leadership' : 'grid'

  return (
    <section className={`committee-section committee-section--${layout}`} aria-labelledby={titleId}>
      <header className="section-heading committee-section__heading">
        <h2 id={titleId}>{committee.title}</h2>
        {committee.description && <p>{committee.description}</p>}
      </header>
      {committee.groups.map(group => (
        <div key={group.id} className="committee-section__group">
          {group.title && (
            <h3 className="committee-section__group-title" id={`committee-${group.id}`}>
              {group.title}
            </h3>
          )}
          {group.description && <p className="committee-section__description">{group.description}</p>}
          <ul className="committee-section__grid" aria-label={group.title ?? committee.title} role="list">
            {group.members.map(member => (
              <li key={`${member.name}:${member.affiliation ?? ''}:${member.track ?? ''}:${member.role ?? ''}`}>
                <MemberCard
                  member={member}
                  groupCommitteeName={committee.id === 'organizing'
                    ? group.title?.replace(/ Members$/, ' Committee')
                    : undefined}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
