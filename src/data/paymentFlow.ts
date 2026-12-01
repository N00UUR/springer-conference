import { registrationFees } from './registrationFees'
import { paymentRoutes } from './conferenceLinks'
import type { AttendanceMode } from './programLocation'

export const paymentSteps = [
  { label: 'Registration', route: paymentRoutes.registration },
  { label: 'Fee Selection', route: paymentRoutes.fees },
  { label: 'Order Summary', route: paymentRoutes.summary },
  { label: 'Payment Method', route: paymentRoutes.method },
  { label: 'Confirmation', route: paymentRoutes.confirmation },
] as const
export type PaymentCurrency = 'EGP' | 'USD'
export type Participant = { fullName: string; email: string; phone: string; university: string; country: string; nationality: string; attendanceMode: AttendanceMode | ''; needsAccommodation: boolean }
export type ResearchPaperDetails = Readonly<{ paperId: string; paperTitle: string; scientificTrackId: string; correspondingAuthorEmail: string }>
export const initialResearchPaperDetails: ResearchPaperDetails = { paperId: '', paperTitle: '', scientificTrackId: 'ai', correspondingAuthorEmail: '' }
export const initialParticipant: Participant = { fullName: '', email: '', phone: '', university: '', country: 'EG', nationality: '', attendanceMode: '', needsAccommodation: false }
export const getCurrency = (country: string): PaymentCurrency => country === 'EG' ? 'EGP' : 'USD'
export const getSelectedFees = (ids: readonly string[]) => registrationFees.filter(fee => ids.includes(fee.id))
export const getPaymentTotal = (ids: readonly string[], currency: PaymentCurrency) => getSelectedFees(ids).reduce((sum, fee) => sum + fee.amounts[currency], 0)
export const formatPaymentNumber = (amount: number) => new Intl.NumberFormat('en-GB').format(amount)

export function normalizeDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, digit => String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(digit) % 10))
}

export function formatPaymentDate(date = new Date()) {
  return date.toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })
}

export function normalizeWalletPhone(value: string) {
  return normalizeDigits(value.trim())
    .replace(/[\s()-]/g, '').replace(/^(?:\+20|0020)/, '0')
}
export const validWalletPhone = (value: string) => /^01[0125]\d{8}$/.test(normalizeWalletPhone(value))

export function receiptFeeType(ids: readonly string[], alreadyPaid: number) {
  if (alreadyPaid) return 'Difference'
  const fees = getSelectedFees(ids)
  return fees.length === 1 ? fees[0].name.replace(/ Fee$/, ' fee') : 'conference fees'
}
