import { useEffect, useRef, useState, type FormEvent } from 'react'
import ActionLink from '../../components/ui/ActionLink'
import { ApiError } from '../../data/api'
import {
  deleteConference, loadConferences, saveConference, submissionUrl, type Conference,
} from '../../data/conferences'
import useDirectory from '../../hooks/useDirectory'

type Access = { token: string; onSignOut: (notice: string) => void }
type Editor = { kind: 'create' } | { kind: 'edit' | 'delete'; conference: Conference }

export default function ManageConferences({ token, onSignOut }: Access) {
  const { directory, retry } = useDirectory(loadConferences)
  const [editor, setEditor] = useState<Editor | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [accessDenied, setAccessDenied] = useState(false)
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])

  function open(next: Editor | null) {
    setError('')
    setNotice('')
    setEditor(next)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editor || pending.current) return
    const data = new FormData(event.currentTarget)
    const text = (key: string) => String(data.get(key) ?? '').trim()
    const fields = { name: text('name'), location: text('location'), year: Number(text('year')), cmtSubmissionLink: text('link') || null }
    setError('')
    if (editor.kind !== 'delete' && (!fields.name || !fields.location || (fields.cmtSubmissionLink && !submissionUrl(fields.cmtSubmissionLink)))) {
      setError('Enter a name, location and a valid HTTPS submission link, or leave the link empty.')
      return
    }
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    try {
      if (editor.kind === 'delete') await deleteConference(editor.conference.id, token, controller.signal)
      else await saveConference(editor.kind === 'edit' ? editor.conference.id : undefined, fields, token, controller.signal)
      if (controller.signal.aborted) return
      setEditor(null)
      setNotice(editor.kind === 'delete' ? 'Conference deleted.' : 'Conference saved.')
      retry()
    } catch (cause) {
      if (controller.signal.aborted) return
      if (cause instanceof ApiError && cause.status === 401) {
        onSignOut('Your session has expired. Please sign in again.')
      } else if (cause instanceof ApiError && cause.status === 403) {
        setAccessDenied(true)
      } else if (cause instanceof ApiError && cause.status < 500) {
        setError(cause.message)
        if (cause.status === 404) {
          setEditor(null)
          retry()
        }
      } else {
        setEditor(null)
        setError('The result could not be confirmed. Check the refreshed list before trying again.')
        retry()
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  const current = editor && editor.kind !== 'create' ? editor.conference : undefined
  if (accessDenied) {
    return <p role="alert">This account does not have permission to manage conferences. Sign out to switch accounts.</p>
  }
  return <div className="account-registration">
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert">{error}</p>}
    {directory.status === 'loading' && <p role="status">Loading conferences…</p>}
    {directory.status === 'error' && <>
      <p role="alert">Couldn’t load the conference list.</p>
      <ActionLink label="Retry conference list" onClick={retry} />
    </>}
    {directory.status === 'ready' && !editor && <>
      {directory.records.length ? <ul>{directory.records.map(conference => <li key={conference.id}>
        <a href={`#/conferences/${conference.id}`}>{conference.name} · {conference.year}</a>{' '}
        <button className="account-page__switch" aria-label={`Edit ${conference.name}`} onClick={() => open({ kind: 'edit', conference })}>Edit</button>{' '}
        <button className="account-page__switch" aria-label={`Delete ${conference.name}`} onClick={() => open({ kind: 'delete', conference })}>Delete</button>
      </li>)}</ul> : <p>No conferences have been added.</p>}
      <ActionLink label="Add conference" onClick={() => open({ kind: 'create' })} />
    </>}
    {editor && <form key={editor.kind + (current?.id ?? '')} onSubmit={submit}>
      <fieldset disabled={busy}>
        <legend>{editor.kind === 'delete' ? `Delete “${current?.name}”?` : editor.kind === 'edit' ? 'Edit conference' : 'Add conference'}</legend>
        {editor.kind === 'delete' ? <p>Deleting this conference removes its public details and submission link.</p> : <>
          <label>Conference name<input name="name" required defaultValue={current?.name} /></label>
          <label>Location<input name="location" required defaultValue={current?.location} /></label>
          <label>Year<input name="year" type="number" required min="2020" max="2100" step="1" defaultValue={current?.year} /></label>
          <label>CMT submission link (optional)<input name="link" type="url" defaultValue={current?.cmtSubmissionLink ?? ''} /></label>
        </>}
        <ActionLink label={editor.kind === 'delete' ? 'Confirm deletion' : 'Save conference'} buttonType="submit" disabled={busy} />
        <button type="button" className="account-page__switch" onClick={() => open(null)}>Cancel</button>
      </fieldset>
    </form>}
  </div>
}
