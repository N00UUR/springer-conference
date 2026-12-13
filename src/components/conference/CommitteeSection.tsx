import type { Committee } from '../../data/conferenceCommittees'
import '../ui/SectionHeading.css'
import MemberCard from './MemberCard'
import './CommitteeSection.css'

const biographyGroups = new Set(['chair', 'co-chairs', 'editors'])

const reviewerTitles: Readonly<Record<string, string>> = {
  'local-reviewers': 'Damanhour University Members',
  'national-reviewers': 'Other Egyptian Universities Members',
}

export default function CommitteeSection({ committee }: Readonly<{ committee: Committee }>) {
  const titleId = `committee-${committee.id}`
  const reviewing = committee.id === 'reviewers'
  const title = reviewing ? 'Reviewers committee' : committee.title
  const layout = committee.id === 'general' ? 'leadership' : 'grid'

  return (
    <section className={`committee-section committee-section--${layout}`} aria-labelledby={titleId}>
      <header className="section-heading committee-section__heading">
        <h2 id={titleId}>{title}</h2>
        {committee.description && <p>{committee.description}</p>}
      </header>
      {committee.groups.map((group, index) => {
        const label = reviewing ? reviewerTitles[group.id] ?? group.title : group.title
        return (
          <div key={group.id} className="committee-section__group">
            {label && (
              <h3 className="committee-section__group-title" id={`committee-${group.id}`}>
                {reviewing && <span aria-hidden="true">{String(index + 1).padStart(2, '0')}–</span>}
                {label}
              </h3>
            )}
            {group.description && <p className="committee-section__description">{group.description}</p>}
            <ul className="committee-section__grid" aria-label={label ?? title} role="list">
              {group.members.map(member => (
                <li key={`${member.name}:${member.affiliation ?? ''}:${member.track ?? ''}:${member.role ?? ''}`}>
                  <MemberCard
                    member={member}
                    showBiography={biographyGroups.has(group.id)}
                    showProfile={committee.id !== 'honorary' && committee.id !== 'organizing'}
                    groupCommitteeName={committee.id === 'organizing'
                      ? group.title?.replace(/ Members$/, ' Committee')
                      : undefined}
                  />
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </section>
  )
}
