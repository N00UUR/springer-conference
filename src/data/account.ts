import { isRecord, isText } from './peopleDirectory'
import { requestApi } from './api'

type Credentials = { email: string; password: string }
type Registration = Credentials & {
  name: string
  phone: string
  country: string
  university?: string
  nationality?: string
}
export type AccountProfile = { participant_id: number; email: string; canManageConferences: boolean }

function canManageConferences(user: Record<string, unknown>) {
  if ('canManageConferences' in user) return user.canManageConferences === true
  if ('isAdmin' in user) return user.isAdmin === true
  if ('role' in user) return typeof user.role === 'string' && user.role.toLowerCase() === 'admin'

  // Older profiles have no role. The API still authorizes every write.
  const configuredId = import.meta.env.VITE_CONFERENCE_ADMIN_ID?.trim()
  return !!configuredId && /^[1-9]\d*$/.test(configuredId) && configuredId === String(user.participant_id)
}

function post(action: 'register' | 'login', data: Credentials | Registration, signal: AbortSignal) {
  return requestApi(`/api/auth/${action}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal,
  })
}

export async function registerAccount(data: Registration, signal: AbortSignal) {
  await post('register', data, signal)
}

export async function signIn(data: Credentials, signal: AbortSignal) {
  const body = await post('login', data, signal)
  if (!isText(body.token)) throw new Error('Missing sign-in token.')
  return body.token
}

export async function loadAccountProfile(token: string, signal: AbortSignal): Promise<AccountProfile> {
  const { user } = await requestApi('/api/auth/profile', { signal }, token)
  if (!isRecord(user) || typeof user.participant_id !== 'number' || !isText(user.email)) {
    throw new Error('Unexpected profile response.')
  }
  return { participant_id: user.participant_id, email: user.email, canManageConferences: canManageConferences(user) }
}
