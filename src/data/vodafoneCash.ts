import { formatPaymentDate, normalizeWalletPhone } from './paymentFlow'
import { paymentStatuses } from './paymentStatuses'

export const walletPreviewIndex = '#/payment/preview/vodafone'
export const walletScreens = ['wallet', 'manual', 'approval', 'timeout', 'insufficient-balance', ...paymentStatuses] as const
export type WalletScreen = typeof walletScreens[number]

export function walletPreviewScreen(hash: string): WalletScreen | undefined {
  if (hash === walletPreviewIndex) return 'wallet'
  return walletScreens.find(screen => hash === walletPreviewIndex + '/' + screen)
}

export const demoMerchantNumber = '0100 761 1842'
const approvalWindow = 2 * 60 * 1000
const manualWindow = 24 * 60 * 60 * 1000

export type WalletAttempt = Readonly<{
  screen: WalletScreen
  mode: 'integrated' | 'manual'
  phone: string
  expiresAt: number
  alreadyPaid: number
  resumeAt?: 'wallet' | 'timeout' | 'approval' | 'pending' | 'late-payment'
  refundRequested?: boolean
  paidAt?: string
}>

export function newWalletAttempt(): WalletAttempt {
  return { screen: 'wallet', mode: 'integrated', phone: '', expiresAt: 0, alreadyPaid: 0 }
}

// Local provider responses for the design preview. No request or receipt leaves the browser.
export function startWalletApproval(attempt: WalletAttempt, phone: string): WalletAttempt {
  if (!navigator.onLine) {
    return { ...attempt, phone, screen: 'connection-error', resumeAt: attempt.screen === 'timeout' ? 'timeout' : 'wallet' }
  }
  return { ...attempt, screen: 'approval', mode: 'integrated', phone: normalizeWalletPhone(phone), expiresAt: Date.now() + approvalWindow }
}

export function startManualTransfer(attempt: WalletAttempt): WalletAttempt {
  return { ...attempt, screen: 'manual', mode: 'manual', expiresAt: Date.now() + manualWindow }
}

export function recordManualProof(attempt: WalletAttempt, phone: string): WalletAttempt {
  if (Date.now() >= attempt.expiresAt) return { ...attempt, screen: 'expired' }
  return navigator.onLine
    ? { ...attempt, phone, screen: 'pending' }
    : { ...attempt, phone, screen: 'connection-error', resumeAt: 'pending' }
}

export function checkWalletStatus(attempt: WalletAttempt): WalletAttempt {
  const { screen } = attempt
  if (screen !== 'approval' && screen !== 'pending' && screen !== 'late-payment') return attempt
  if (screen === 'approval' && Date.now() >= attempt.expiresAt) return { ...attempt, screen: 'timeout' }
  if (!navigator.onLine) return { ...attempt, screen: 'connection-error', resumeAt: screen }
  if (screen === 'pending') return { ...attempt, screen: 'success', paidAt: formatPaymentDate() }
  return { ...attempt, screen: 'pending' }
}

export function walletFixture(screen: WalletScreen): WalletAttempt {
  const sample = { ...newWalletAttempt(), phone: '010023145632' }
  if (screen === 'wallet') return newWalletAttempt()
  const integrated = ['approval', 'timeout', 'insufficient-balance', 'canceled', 'pending', 'success'].includes(screen)
  const attempt = integrated ? sample : startManualTransfer(sample)
  if (screen === 'approval') return { ...attempt, screen, expiresAt: Date.now() + 108_000 }
  if (screen === 'manual') return { ...attempt, screen, phone: '', expiresAt: Date.now() + (23 * 3600 + 48 * 60 + 16) * 1000 }
  return { ...attempt, screen, paidAt: screen === 'success' ? '14 April 2027, 10:42 AM' : undefined }
}
