import { useEffect, useRef, useState } from 'react'
import ActionLink from '../../components/ui/ActionLink'
import { ApiError } from '../../data/api'
import { createMyRegistration, loadMyRegistration, type ConferenceRegistration } from '../../data/conferenceRegistration'
import AccountTransactions from './AccountTransactions'

type RegistrationState =
  | { status: 'checking' | 'saving' }
  | { status: 'empty'; message?: string }
  | { status: 'error'; message: string }
  | { status: 'registered'; registration: ConferenceRegistration }

type Props = { token: string; onSignOut: (notice: string) => void }

export default function ConferenceRegistrationSection({ token, onSignOut }: Props) {
  const [state, setState] = useState<RegistrationState>({ status: 'checking' })
  const [attempt, setAttempt] = useState(0)
  const submitRequest = useRef<AbortController | null>(null)
  const confirmed = useRef(false)
  const uncertain = useRef(false)
  useEffect(() => () => submitRequest.current?.abort(), [])

  useEffect(() => {
    const controller = new AbortController()
    loadMyRegistration(token, controller.signal).then(registration => {
      if (controller.signal.aborted) return
      if (registration) {
        setState({ status: 'registered', registration })
      } else if (confirmed.current) {
        setState({ status: 'error', message: 'Your registration exists, but its details are currently unavailable.' })
      } else {
        setState({ status: 'empty', message: uncertain.current ? 'No registration was found after the last attempt.' : undefined })
      }
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      if (error instanceof ApiError && error.status === 401) {
        onSignOut('Your session has expired. Please sign in again.')
      } else {
        setState({ status: 'error', message: 'We couldn’t check your registration. Please try again.' })
      }
    })
    return () => controller.abort()
  }, [token, onSignOut, attempt])

  function checkRegistration() {
    setState({ status: 'checking' })
    setAttempt(value => value + 1)
  }

  async function register() {
    if (state.status !== 'empty' || submitRequest.current) return
    const controller = new AbortController()
    submitRequest.current = controller
    setState({ status: 'saving' })
    try {
      await createMyRegistration(token, controller.signal)
      confirmed.current = true
    } catch (error) {
      if (controller.signal.aborted) return
      if (error instanceof ApiError && error.status === 401) {
        onSignOut('Your session has expired. Please sign in again.')
        return
      }
      if (error instanceof ApiError && error.status === 409) {
        confirmed.current = true
      } else if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
        setState({ status: 'empty', message: error.message })
        return
      } else {
        // The server may have committed the registration before the response was lost.
        uncertain.current = true
      }
    } finally {
      submitRequest.current = null
    }
    if (!controller.signal.aborted) checkRegistration()
  }

  return <section className="account-registration" aria-labelledby="account-registration-title">
    <h2 id="account-registration-title">Conference registration</h2>
    {state.status === 'checking' && <p role="status">Checking your registration…</p>}
    {state.status === 'saving' && <p role="status">Registering…</p>}
    {state.status === 'error' && <>
      <p role="alert">{state.message}</p>
      <button type="button" className="account-page__switch" onClick={checkRegistration}>Check registration again</button>
    </>}
    {state.status === 'empty' && <>
      <p>Your account country determines your participation fee. Payment is a separate step.</p>
      {state.message && <p role="alert">{state.message}</p>}
      <ActionLink label="Register for the conference" onClick={register} />
    </>}
    {state.status === 'registered' && <><dl>
      <dt>Registration status</dt><dd>{state.registration.registration_status}</dd>
      <dt>Participant group</dt><dd className="account-fees__group">{state.registration.participant_group.toLowerCase().replaceAll('_', ' ')}</dd>
      <dt>Registration total</dt><dd>{state.registration.total_amount} {state.registration.currency_code}</dd>
    </dl>
      <AccountTransactions token={token} onSignOut={onSignOut} registration={state.registration} />
    </>}
  </section>
}
