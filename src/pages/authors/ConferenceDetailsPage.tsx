import { useEffect, useState } from 'react'
import ProgramHeader from '../../components/program/ProgramHeader'
import ActionLink from '../../components/ui/ActionLink'
import { ApiError } from '../../data/api'
import { loadConference, submissionUrl, type Conference } from '../../data/conferences'

export default function ConferenceDetailsPage({ id }: { id: number }) {
  const [record, setRecord] = useState<Conference>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    loadConference(id, controller.signal).then(result => {
      if (!controller.signal.aborted) setRecord(result)
    }).catch(cause => {
      if (!controller.signal.aborted) setError(cause instanceof ApiError && cause.status === 404
        ? 'This conference is no longer available.' : 'Couldn’t load conference details.')
    })
    return () => controller.abort()
  }, [id, attempt])

  const link = submissionUrl(record?.cmtSubmissionLink)
  let submission = <p role="status">Loading conference details…</p>
  if (record) {
    submission = link ? <ActionLink label="Submit on Microsoft CMT" href={link} openInNewTab />
      : <p>The submission link is not available yet.</p>
  }
  if (error) {
    submission = <><p role="alert">{error}</p><ActionLink label="Try again"
      onClick={() => { setError(''); setAttempt(value => value + 1) }} /></>
  }

  return <main className="account-page" lang="en" dir="ltr">
    <ProgramHeader activeGroup={null} showFacts={false} title={record?.name ?? 'Conference details'}
      description={record ? `${record.location} · ${record.year}` : ''} />
    <section className="account-page__card" aria-label="Conference submission">
      {submission}
      <a href="#/submit-paper">Back to paper submission</a>
    </section>
  </main>
}
