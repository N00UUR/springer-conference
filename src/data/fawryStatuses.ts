import { paymentRoutes } from './conferenceLinks'
import type { FawryPreview } from './paymentMethods'

export {
  isPaymentStatus as isFawryStatus,
  paymentStatuses as fawryStatuses,
  type PaymentStatus as FawryStatus,
} from './paymentStatuses'

export const fawryPreviewPrefix = '#/payment/preview/'

export function getFawryRoute(attempt: FawryPreview) {
  if (attempt.status === 'success') return paymentRoutes.success
  if (attempt.status === 'canceled') return paymentRoutes.canceled
  if (Date.now() >= attempt.expiresAt) return paymentRoutes.expired
  if (attempt.interrupted) return paymentRoutes.interrupted
  return attempt.status === 'pending' ? paymentRoutes.pending : paymentRoutes.confirmation
}
