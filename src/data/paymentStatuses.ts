export const paymentStatuses = ['pending', 'success', 'expired', 'canceled', 'late-payment', 'extra-payment', 'refund', 'partial-payment', 'connection-error'] as const
export type PaymentStatus = typeof paymentStatuses[number]
export const isPaymentStatus = (value: string): value is PaymentStatus => paymentStatuses.some(status => status === value)
