export const visaPreviewPrefix = '#/payment/preview/visa/'
const screens = ['details', 'verify', 'pending', 'success', 'canceled', 'extra-payment', 'partial-payment', 'connection-error'] as const
export type CardScreen = typeof screens[number]
const frames = ['methods', 'selected', ...screens] as const
export function visaPreviewFrame(hash: string) {
  return frames.find(frame => hash === visaPreviewPrefix + frame)
}

export type CardAttempt = Readonly<{
  screen: CardScreen
  lastFour?: string
  paidAt?: string
  resumeAt?: 'details' | 'verify' | 'pending' | 'extra-payment'
  refundRequested?: boolean
}>
export function newCardAttempt(): CardAttempt {
  return { screen: 'details' }
}
export function cardFixture(screen: CardScreen): CardAttempt {
  return { screen, lastFour: screen === 'details' ? undefined : '1111' }
}
