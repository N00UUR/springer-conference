import { requestApi } from './api'
import { isRecord, isText } from './peopleDirectory'

export type FeeRate = {
  fee_code?: string
  rate_id: number
  fee_name: string
  participant_group: string
  currency_code: string
  amount: number | string
}

export function isFeeAmount(amount: unknown): amount is number | string {
  return (typeof amount === 'number' && Number.isFinite(amount) && amount >= 0)
    || (typeof amount === 'string' && Number.isFinite(Number(amount)) && /^\d+(\.\d+)?$/.test(amount))
}

function isFeeRate(row: unknown): row is FeeRate {
  if (!isRecord(row)) return false
  return typeof row.rate_id === 'number' && Number.isSafeInteger(row.rate_id)
    && (row.fee_code === undefined || isText(row.fee_code))
    && isText(row.fee_name) && isText(row.participant_group) && isText(row.currency_code)
    && isFeeAmount(row.amount)
}

export async function loadAvailableFees(token: string, signal: AbortSignal): Promise<FeeRate[]> {
  const { fees } = await requestApi('/api/registrations/fees', { signal }, token)
  if (!Array.isArray(fees) || !fees.every(isFeeRate)) throw new Error('Unexpected registration fees response.')
  return fees
}
