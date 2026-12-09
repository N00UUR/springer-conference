import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import ActionLink from '../../components/ui/ActionLink'
import { ApiError } from '../../data/api'
import { conferenceTracks } from '../../data/conferenceTracks'
import { loadPapers, loadPaper, registerPaper, type Paper } from '../../data/papers'
import useDirectory from '../../hooks/useDirectory'
import './MyPapers.css'

type PaperAccess = { token: string; onError: (cause: unknown) => string }

function PaperDetails({ id, token, onError }: PaperAccess & { id: number }) {
  const [paper, setPaper] = useState<Paper | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    loadPaper(id, token, controller.signal).then(record => {
      if (!controller.signal.aborted) setPaper(record)
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) setError(onError(cause))
    })
    return () => controller.abort()
  }, [id, token, onError, attempt])

  if (error) return <div><p role="alert">{error}</p>
    <button type="button" className="account-page__switch" onClick={() => {
      setError(''); setAttempt(value => value + 1)
    }}>Retry details</button>
  </div>
  if (!paper) return <p role="status">Loading paper details…</p>
  const status = paper.acceptance_status.replaceAll('_', ' ').toLowerCase()
  return <dl className="my-papers__details">
    <dt>CMT paper ID</dt><dd>{paper.cmt_paper_id}</dd>
    {paper.scientific_track_name && <><dt>Scientific track</dt><dd>{paper.scientific_track_name}</dd></>}
    <dt>Acceptance status</dt><dd>{status.charAt(0).toUpperCase() + status.slice(1)}</dd>
  </dl>
}

function PaperForm({ token, onError, onSaved, onCancel, onRefresh }: PaperAccess & {
  onSaved: () => void; onCancel: () => void; onRefresh: () => void
}) {
  const pending = useRef<AbortController | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => () => pending.current?.abort(), [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const fields = new FormData(event.currentTarget)
    const title = String(fields.get('title') ?? '').trim()
    const reference = String(fields.get('reference') ?? '').trim()
    const track = String(fields.get('track') ?? '').trim()
    if (!title || !reference) {
      setError('Enter the paper title and CMT paper ID.')
      return
    }
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setError('')
    try {
      await registerPaper({ paper_title: title, cmt_paper_id: reference, scientific_track_name: track || undefined },
        token, controller.signal)
      if (!controller.signal.aborted) onSaved()
    } catch (cause) {
      if (controller.signal.aborted) return
      if (!(cause instanceof ApiError) || cause.status >= 500) {
        setError('We couldn’t confirm whether your paper was saved. Check My papers before trying again.')
        onRefresh()
      } else {
        setError(onError(cause))
        if (cause.status === 409) onRefresh()
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return <form method="post" onSubmit={submit} className="my-papers__form">
    <p>Enter the details of a paper you have already submitted through Microsoft CMT.</p>
    <fieldset disabled={busy}>
      <label>CMT paper ID<input name="reference" required maxLength={100} /></label>
      <label>Paper title<input name="title" required maxLength={500} /></label>
      <div className="account-page__field">
        <label htmlFor="paper-track">Scientific track (optional)</label>
        <select name="track" id="paper-track" defaultValue="">
          <option value="">Select a track</option>
          {conferenceTracks.map(track => <option value={track.title} key={track.id}>{track.title}</option>)}
        </select>
      </div>
    </fieldset>
    {error && <p role="alert">{error}</p>}
    <div className="my-papers__actions">
      <ActionLink label={busy ? 'Saving…' : 'Save paper'} buttonType="submit" disabled={busy} />
      <button type="button" className="account-page__switch" disabled={busy} onClick={onCancel}>Cancel</button>
    </div>
  </form>
}

export default function MyPapers({ token, onSignOut }: {
  token: string; onSignOut: (message: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [saved, setSaved] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const onError = useCallback((cause: unknown) => {
    if (cause instanceof ApiError && cause.status === 401) onSignOut('Your session has expired. Please sign in again.')
    return cause instanceof ApiError ? cause.message : 'We couldn’t load your paper data. Try again.'
  }, [onSignOut])
  const load = useCallback(async (signal: AbortSignal) => {
    try { return await loadPapers(token, signal) }
    catch (cause) {
      if (!signal.aborted) onError(cause)
      throw cause
    }
  }, [token, onError])
  const { directory, retry } = useDirectory(load)

  return <section className="my-papers" aria-labelledby="my-papers-title">
    <h2 id="my-papers-title">My papers</h2>
    {saved && <p role="status">Paper registered.</p>}
    {directory.status === 'loading' && <p role="status">Loading your papers…</p>}
    {directory.status === 'error' && <div>
      <p role="alert">We couldn’t load your papers.</p>
      <button type="button" className="account-page__switch" onClick={retry}>Retry list</button>
    </div>}
    {directory.status === 'ready' && (directory.records.length === 0
      ? <p>You haven’t registered any papers yet.</p>
      : <ul className="my-papers__list">{directory.records.map(paper => {
        const open = selectedId === paper.paper_id
        return <li key={paper.paper_id}>
          <h3>{paper.paper_title}</h3>
          <button type="button" className="account-page__switch" aria-expanded={open}
            aria-label={`${open ? 'Hide' : 'View'} details for ${paper.paper_title}`}
            onClick={() => setSelectedId(open ? null : paper.paper_id)}>{open ? 'Hide details' : 'View details'}</button>
          {open && <PaperDetails id={paper.paper_id} token={token} onError={onError} />}
        </li>
      })}</ul>)}
    {editing
      ? <PaperForm token={token} onError={onError} onRefresh={retry} onCancel={() => setEditing(false)}
          onSaved={() => { setEditing(false); setSaved(true); setSelectedId(null); retry() }} />
      : <ActionLink label="Register a paper" variant="outline" onClick={() => { setEditing(true); setSaved(false) }} />}
  </section>
}
