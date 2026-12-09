import { requestApi } from './api'
import { isFeeAmount } from './availableFees'
import { isRecord, isText } from './peopleDirectory'

export type Payment = {
  payment_id: number
  payment_method: string
  payment_status: string
  requested_amount: number | string
  received_amount: number | string
  currency_code: string
}

export type Refund = {
  refund_id: number
  payment_id: number
  refund_status: string
  refund_amount: number | string
}

function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isPayment(value: unknown): value is Payment {
  return isRecord(value) && isId(value.payment_id) && isText(value.payment_method)
    && isText(value.payment_status) && isText(value.currency_code)
    && isFeeAmount(value.requested_amount) && isFeeAmount(value.received_amount)
}

function isRefund(value: unknown): value is Refund {
  return isRecord(value) && isId(value.refund_id) && isId(value.payment_id)
    && isText(value.refund_status) && isFeeAmount(value.refund_amount)
}

export async function loadMyPayments(token: string, signal: AbortSignal) {
  const { payments } = await requestApi('/api/payments/my-payments', { signal }, token)
  if (!Array.isArray(payments) || !payments.every(isPayment)) throw new Error('Unexpected payment history.')
  return payments
}

export async function loadMyRefunds(token: string, signal: AbortSignal) {
  const { refunds } = await requestApi('/api/refunds/my-refunds', { signal }, token)
  if (!Array.isArray(refunds) || !refunds.every(isRefund)) throw new Error('Unexpected refund history.')
  return refunds
}

function postRequest(path: '/api/payments' | '/api/refunds', body: object, token: string, signal: AbortSignal) {
  return requestApi(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal,
  }, token)
}

export function requestPayment(method: string, walletPhone: string, token: string, signal: AbortSignal) {
  return postRequest('/api/payments', {
    payment_method: method,
    wallet_phone: method === 'VODAFONE_CASH' ? walletPhone : undefined,
  }, token, signal)
}

export function requestRefund(paymentId: number, walletPhone: string, token: string, signal: AbortSignal) {
  return postRequest('/api/refunds', {
    payment_id: paymentId, refund_wallet_phone: walletPhone || undefined,
  }, token, signal)
}
