import fawryLogo from '../assets/logos/payment/fawry.png'
import vodafoneLogo from '../assets/logos/payment/vodafone-cash.png'
import cardLogo from '../assets/logos/payment/visa-mastercard.png'
import type { PaymentCurrency } from './paymentFlow'

export type PaymentMethodId = 'fawry' | 'vodafone' | 'card'
export const paymentMethods = [
  { id: 'fawry', name: 'Fawry', logo: fawryLogo, region: 'EGYPT ONLY', description: 'Pay at Fawry outlets or through supported apps.', egyptOnly: true },
  { id: 'vodafone', name: 'Vodafone Cash', logo: vodafoneLogo, region: 'EGYPT ONLY', description: 'Pay securely using your Vodafone mobile wallet.', egyptOnly: true },
  { id: 'card', name: 'Visa / Mastercard', logo: cardLogo, region: 'AVAILABLE WORLDWIDE', description: 'Secure online card payment through a hosted gateway.', egyptOnly: false },
] as const
export type PaymentMethod = typeof paymentMethods[number]
export const isMethodAvailable = (method: PaymentMethod, currency: PaymentCurrency) => !method.egyptOnly || currency === 'EGP'
export const demoFawryDuration = 24 * 60 * 60 * 1000
export type FawryPreview = Readonly<{
  reference: string
  expiresAt: number
  status: 'reference' | 'pending' | 'canceled' | 'success'
  paidAt?: string
  interrupted?: boolean
}>
// Figma-matching reference numbers are generated locally for the UI preview only.
export const formatFawryPreviewReference = (sequence: number) => `963 455 ${String(sequence).padStart(4, '0')}`
let previewSequence = 7281
export const createFawryPreview = (): FawryPreview => ({
  reference: formatFawryPreviewReference(previewSequence++),
  expiresAt: Date.now() + demoFawryDuration,
  status: 'reference',
})
