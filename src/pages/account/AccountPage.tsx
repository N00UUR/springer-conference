import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import SiteHeader from '../../components/layout/SiteHeader'
import ActionLink from '../../components/ui/ActionLink'
import {
  loadAccountProfile, registerAccount, signIn, type AccountProfile,
} from '../../data/account'
import { ApiError } from '../../data/api'
import MyPapers from './MyPapers'
import ManageConferences from './ManageConferences'
import AccountFees from './AccountFees'
import ConferenceRegistrationSection from './ConferenceRegistrationSection'
import { paymentCountries } from '../../data/paymentCountries'
import './AccountPage.css'

function AccountForm({ onSignIn, initialNotice, staff = false }: {
  onSignIn: (token: string) => void
  initialNotice: string
  staff?: boolean
}) {
  const [registering, setRegistering] = useState(false)
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState(initialNotice)
  const [error, setError] = useState('')
  const pending = useRef<AbortController | null>(null)
  useEffect(() => () => pending.current?.abort(), [])

  function switchMode() {
    setRegistering(current => !current)
    setNotice('')
    setError('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const data = new FormData(event.currentTarget)
    const field = (key: string) => String(data.get(key) ?? '')
    const credentials = { email: email.trim(), password: field('password') }
    const controller = new AbortController()
    pending.current = controller
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (registering) {
        await registerAccount({
          ...credentials, name: field('name').trim(), phone: field('phone').trim(),
          country: field('country'), university: field('university').trim() || undefined,
          nationality: field('nationality').trim() || undefined,
        }, controller.signal)
        if (controller.signal.aborted) return
        setRegistering(false)
        setNotice('Account created. Sign in with your email and password.')
      } else {
        const token = await signIn(credentials, controller.signal)
        if (!controller.signal.aborted) onSignIn(token)
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(cause instanceof ApiError ? cause.message : 'Couldn’t reach the account service. Try again.')
      }
    } finally {
      pending.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  return <>
    <h1>{registering ? 'Create an account' : 'Sign in'}</h1>
    {staff && <p>Sign in with your administrator account to manage conferences.</p>}
    {notice && <p role="status">{notice}</p>}
    <form key={registering ? 'register' : 'login'} method="post" onSubmit={submit}>
      <fieldset disabled={busy}>
        {registering && <label>Full name<input name="name" autoComplete="name" required /></label>}
        <label>Email<input name="email" type="email" autoComplete="username" value={email}
          onChange={event => setEmail(event.target.value)} required /></label>
        <div>
          <label>Password<input name="password" type="password"
            autoComplete={registering ? 'new-password' : 'current-password'}
            minLength={registering ? 8 : undefined}
            aria-describedby={registering ? 'password-hint' : undefined} required /></label>
          {registering && <small id="password-hint">Use at least 8 characters.</small>}
        </div>
        {registering && <>
          <label>Phone<input name="phone" type="tel" autoComplete="tel" required /></label>
          <div className="account-page__field">
            <label htmlFor="account-country">Country</label>
            <select id="account-country" name="country" defaultValue="" autoComplete="country-name" required>
              <option value="" disabled>Select your country</option>
              {paymentCountries.map(country => <option key={country.code} value={country.name}>{country.name}</option>)}
            </select>
          </div>
          <label>University (optional)<input name="university" autoComplete="organization" /></label>
          <label>Nationality (optional)<input name="nationality" /></label>
        </>}
      </fieldset>
      {error && <p role="alert">{error}</p>}
      <ActionLink buttonType="submit" disabled={busy}
        label={busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'} />
    </form>
    {!staff && <button type="button" className="account-page__switch" disabled={busy} onClick={switchMode}>
      {registering ? 'Already have an account? Sign in' : 'Create an account'}
    </button>}
  </>
}

function Profile({ token, onSignOut, staff }: {
  token: string
  onSignOut: (notice: string) => void
  staff: boolean
}) {
  const [profile, setProfile] = useState<AccountProfile | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    loadAccountProfile(token, controller.signal).then(data => {
      if (!controller.signal.aborted) setProfile(data)
    }).catch((cause: unknown) => {
      if (controller.signal.aborted) return
      if (cause instanceof ApiError && cause.status === 401) {
        onSignOut('Your session has expired. Please sign in again.')
      } else {
        setFailed(true)
      }
    })
    return () => controller.abort()
  }, [token, attempt, onSignOut])

  return <>
    <h1>{staff ? 'Manage conferences' : 'My account'}</h1>
    {!profile && <p role="status">{failed ? 'We couldn’t load your profile.' : 'Loading your profile…'}</p>}
    {failed && <ActionLink label="Try again" onClick={() => { setFailed(false); setAttempt(current => current + 1) }} />}
    {staff && profile && (profile.canManageConferences
      ? <ManageConferences token={token} onSignOut={onSignOut} />
      : <p role="alert">This account does not have permission to manage conferences.</p>)}
    {!staff && profile && <>
      <dl><dt>Email</dt><dd>{profile.email}</dd></dl>
      {profile.canManageConferences && <a href="#/admin/conferences">Manage conferences</a>}
      <MyPapers token={token} onSignOut={onSignOut} />
      <AccountFees token={token} onSignOut={onSignOut} />
      <ConferenceRegistrationSection token={token} onSignOut={onSignOut} />
    </>}
    <button type="button" className="account-page__switch" onClick={() => onSignOut('You’re signed out.')}>Sign out</button>
  </>
}

export default function AccountPage({ token, onTokenChange, conferenceAdmin = false }: {
  token: string | null
  onTokenChange: (token: string | null) => void
  conferenceAdmin?: boolean
}) {
  const [notice, setNotice] = useState('')
  const signOut = useCallback((message: string) => {
    setNotice(message)
    onTokenChange(null)
  }, [onTokenChange])

  return <main className="account-page" lang="en" dir="ltr">
    <div className="account-page__header">
      <div className="page-container"><SiteHeader activeGroup="Account" /></div>
    </div>
    <section className="account-page__card" aria-label="Conference account">
      {!token && <AccountForm onSignIn={onTokenChange} initialNotice={notice} staff={conferenceAdmin} />}
      {token && <Profile key={token} token={token} onSignOut={signOut} staff={conferenceAdmin} />}
      {conferenceAdmin && <a href="#/account">My account</a>}
    </section>
  </main>
}
