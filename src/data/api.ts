import { isRecord, isText } from './peopleDirectory'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export async function requestApi(path: `/api/${string}`, init: RequestInit, token?: string) {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(path, { ...init, headers, cache: 'no-store' })
  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message = response.status < 500 && isRecord(body) && isText(body.message)
      ? body.message : 'The conference service is unavailable. Try again.'
    throw new ApiError(response.status, message)
  }
  if (!isRecord(body) || body.success !== true) throw new Error('Unexpected conference service response.')
  return body
}
