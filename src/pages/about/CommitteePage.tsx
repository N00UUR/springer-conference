import { useEffect } from 'react'
import useDirectory from '../../hooks/useDirectory'
import SiteHeader from '../../components/layout/SiteHeader'
import SectionHeading from '../../components/ui/SectionHeading'
import ActionLink from '../../components/ui/ActionLink'
import CommitteeSection from '../../components/conference/CommitteeSection'
import { loadConferenceCommittees } from '../../data/conferenceCommittees'
import './CommitteePage.css'

export default function CommitteePage() {
  const { directory, retry } = useDirectory(loadConferenceCommittees)

  useEffect(() => {
    if (directory.status !== 'ready') return
    const section = new URLSearchParams(window.location.search).get('committee')
    if (section) document.getElementById(`committee-${section}`)?.scrollIntoView({ behavior: 'instant' })
  }, [directory])

  return (
    <main className="committee-page" lang="en" dir="ltr">
      <div className="page-container committee-page__nav"><SiteHeader activeGroup="About" /></div>
      <div className="page-container">
        <SectionHeading
          level={1}
          className="committee-page__intro"
          titleId="committee-page-title"
          title="Conference Committee"
          description="DICICDI 2027 is run by its committees, appointed by the Faculty of Computers and Information, Damanhour University."
        />
        {directory.status === 'loading' && <p role="status">Loading committee members…</p>}
        {directory.status === 'error' && (
          <div>
            <p role="alert">The committee directory could not be loaded.</p>
            <ActionLink label="Try again" onClick={retry} variant="outline" />
          </div>
        )}
        {directory.status === 'ready' && (
          <div className="committee-page__sections">
            {directory.records.length === 0 && <p>No committee members are listed yet.</p>}
            {directory.records.map(committee => <CommitteeSection key={committee.id} committee={committee} />)}
          </div>
        )}
      </div>
    </main>
  )
}
