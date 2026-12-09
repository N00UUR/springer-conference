import { ApiError, requestApi } from './api'
import { isFeeAmount } from './availableFees'
import { isRecord, isText } from './peopleDirectory'

export type ConferenceRegistration = {
  participant_group: string
  currency_code: string
  total_amount: number | string
  registration_status: string
}

export async function loadMyRegistration(token: string, signal: AbortSignal): Promise<ConferenceRegistration | null> {
  try {
    const { registration } = await requestApi('/api/registrations/my-registration', { signal }, token)
    if (!isRecord(registration)) throw new Error('Missing conference registration.')
    const { participant_group, currency_code, total_amount, registration_status } = registration
    if (!isFeeAmount(total_amount) || !isText(participant_group) || !isText(currency_code) || !isText(registration_status)) {
      throw new Error('Unexpected conference registration.')
    }
    return { participant_group, currency_code, total_amount, registration_status }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404 && error.message === 'No registration found for this participant') {
      return null
    }
    throw error
  }
}

export async function createMyRegistration(token: string, signal: AbortSignal) {
  await requestApi('/api/registrations', { method: 'POST', signal }, token)
}
