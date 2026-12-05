import { useEffect, useState } from 'react'
import SiteHeader from '../../components/layout/SiteHeader'
import SectionHeading from '../../components/ui/SectionHeading'
import ActionLink from '../../components/ui/ActionLink'
import CommitteeSection from '../../components/conference/CommitteeSection'
import { loadConferenceCommittees, type Committee } from '../../data/conferenceCommittees'
import './CommitteePage.css'

type DirectoryState =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; committees: readonly Committee[] }

export default function CommitteePage() {
  const [directory, setDirectory] = useState<DirectoryState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    loadConferenceCommittees(controller.signal).then(
      committees => {
        if (!controller.signal.aborted) setDirectory({ status: 'ready', committees })
      },
      () => {
        if (!controller.signal.aborted) setDirectory({ status: 'error' })
      },
    )
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    if (directory.status !== 'ready') return
    const section = new URLSearchParams(window.location.search).get('committee')
    if (section) document.getElementById(`committee-${section}`)?.scrollIntoView({ behavior: 'instant' })
  }, [directory])

  function retry() {
    setDirectory({ status: 'loading' })
    setAttempt(previous => previous + 1)
  }

  return (
    <main className="committee-page" lang="en" dir="ltr">
      <div className="page-container committee-page__nav"><SiteHeader activeGroup="About" /></div>
      <div className="page-container">
        <SectionHeading
          level={1}
          className="committee-page__intro"
          titleId="committee-page-title"
          title="Conference Committee"
          description="Committee members, track chairs and editors of DICICDI 2027."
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
            {directory.committees.length === 0 && <p>No committee members are listed yet.</p>}
            {directory.committees.map(committee => <CommitteeSection key={committee.id} committee={committee} />)}
          </div>
        )}
      </div>
    </main>
  )
}
