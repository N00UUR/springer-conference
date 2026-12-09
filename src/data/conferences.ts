import { conferenceDates } from './conferenceDates'
import { isRecord, isText } from './peopleDirectory'
import { requestApi } from './api'

export type ConferenceFields = {
  name: string
  location: string
  year: number
  cmtSubmissionLink: string | null
}

export type Conference = ConferenceFields & { id: number }

function asConference(value: unknown): Conference {
  if (!isRecord(value)) throw new Error('Unexpected conference record.')
  const year = typeof value.year === 'string' || typeof value.year === 'number' ? Number(value.year) : NaN
  if (typeof value.id !== 'number' || !Number.isSafeInteger(value.id) || value.id < 1
    || !isText(value.name) || !isText(value.location)
    || !Number.isInteger(year) || year < 2020 || year > 2100
    || !(value.cmtSubmissionLink === null || typeof value.cmtSubmissionLink === 'string')) {
    throw new Error('Unexpected conference record.')
  }
  return { id: value.id, name: value.name, location: value.location, year, cmtSubmissionLink: value.cmtSubmissionLink }
}

export async function loadConferences(signal: AbortSignal) {
  const { conferences } = await requestApi('/api/conferences', { signal })
  if (!Array.isArray(conferences)) throw new Error('Unexpected conference list.')
  return conferences.map(asConference)
}

export async function loadConference(id: number, signal: AbortSignal) {
  const { conference } = await requestApi(`/api/conferences/${id}`, { signal })
  const result = asConference(conference)
  if (result.id !== id) throw new Error('Unexpected conference ID.')
  return result
}

export function saveConference(id: number | undefined, fields: ConferenceFields, token: string, signal: AbortSignal) {
  return requestApi(id === undefined ? '/api/conferences' : `/api/conferences/${id}`, {
    method: id === undefined ? 'POST' : 'PUT', signal,
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields),
  }, token)
}

export function deleteConference(id: number, token: string, signal: AbortSignal) {
  return requestApi(`/api/conferences/${id}`, { method: 'DELETE', signal }, token)
}

export function currentConference(conferences: readonly Conference[]) {
  const year = conferenceDates.conferenceDay.slice(0, 4)
  const fullName = 'damanhour international conference on intelligent computing and digital innovation'
  const matches = conferences.filter(conference => {
    const name = conference.name.toLowerCase().replace(/\s+/g, ' ').trim()
    return String(conference.year) === year
      && (/\bdicicdi\b/i.test(name) || name === `dicicdi${year}` || name.includes(fullName))
  })
  return matches.length === 1 ? matches[0] : undefined
}

export function submissionUrl(link: string | null | undefined) {
  if (!link) return undefined
  try {
    const url = new URL(link)
    if (url.protocol === 'https:' && url.hostname.includes('.') && !url.username && !url.password) return url.href
  } catch {
    // Leave submission disabled until a valid URL is available.
  }
  return undefined
}
