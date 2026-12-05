import type { Committee } from '../../data/conferenceCommittees'
import '../ui/SectionHeading.css'
import MemberCard from './MemberCard'
import './CommitteeSection.css'

export default function CommitteeSection({ committee }: Readonly<{ committee: Committee }>) {
  const titleId = `committee-${committee.id}`
  return (
    <section className={`committee-section committee-section--${committee.layout ?? 'grid'}`} aria-labelledby={titleId}>
      <header className="section-heading committee-section__heading">
        <h2 id={titleId}>{committee.title}</h2>
        {committee.description && <p>{committee.description}</p>}
      </header>
      {committee.groups.map((group, index) => (
        <div key={group.id} className="committee-section__group">
          {group.title && (
            <h3 className="committee-section__group-title">
              {committee.id === 'scientific' && (
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}–</span>
              )}
              {group.title}
            </h3>
          )}
          <div className="committee-section__grid">
            {group.members.map(member => (
              <MemberCard key={`${member.name}:${member.affiliation}:${member.role ?? ''}`} member={member} />
            ))}
          </div>
        </div>
      ))}
    </section>
  )
}
