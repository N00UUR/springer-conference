import { formatPaymentDate, getPaymentTotal, receiptFeeType, type PaymentCurrency } from '../../data/paymentFlow'
import { newCardAttempt, type CardAttempt } from '../../data/cardPayment'
import { usePaymentScreenFocus } from '../../hooks/usePaymentScreenFocus'
import PaymentStatusPage from './PaymentStatusPage'
import { CardDetailsForm, CardVerificationForm } from './CardPaymentForms'

type Props = Readonly<{
  attempt: CardAttempt
  ids: readonly string[]
  currency: PaymentCurrency
  alreadyPaid: number
  onUpdate: (next: CardAttempt, alreadyPaid?: number) => void
  onBack: () => void
  onChangeMethod: () => void
}>

export default function CardPaymentFlow({ attempt, ids, currency, alreadyPaid, onUpdate, onBack, onChangeMethod }: Props) {
  const { screen } = attempt
  usePaymentScreenFocus(screen)
  const cancel = (lastFour = attempt.lastFour) => onUpdate({ ...attempt, lastFour, screen: 'canceled' })
  function interrupt(resumeAt: NonNullable<CardAttempt['resumeAt']>) {
    onUpdate({ ...attempt, screen: 'connection-error', resumeAt })
  }
  if (screen === 'details') {
    return <CardDetailsForm {...{ ids, currency, alreadyPaid, onBack }} onCancel={cancel}
      onPay={lastFour => navigator.onLine ? onUpdate({ lastFour, screen: 'verify' }) : interrupt('details')} />
  }
  if (screen === 'verify') {
    return <CardVerificationForm onCancel={() => cancel()} onVerify={() => {
      if (!navigator.onLine) return interrupt('verify')
      onUpdate({ ...attempt, screen: 'pending' })
    }} />
  }
  const total = getPaymentTotal(ids, currency)
  const amount = total - alreadyPaid
  const difference = Math.min(amount, Math.max(1, Math.round(amount * 0.05)))
  function retry() {
    if (screen === 'connection-error') {
      if (navigator.onLine) onUpdate({ ...attempt, screen: attempt.resumeAt ?? 'pending' })
    } else onUpdate(newCardAttempt())
  }
  return <PaymentStatusPage key={screen} status={screen} method="Visa / Mastercard" currency={currency}
    reference={attempt.lastFour ? '**** **** **** ' + attempt.lastFour : '—'} amount={amount} difference={difference}
    feeType={receiptFeeType(ids, alreadyPaid)} paymentDate={attempt.paidAt}
    onChangeMethod={onChangeMethod} onRetry={retry}
    onCheckStatus={() => {
      if (!navigator.onLine) return interrupt('pending')
      onUpdate({ ...attempt, screen: 'success', paidAt: formatPaymentDate() })
    }}
    onRefund={() => {
      if (!navigator.onLine) return interrupt('extra-payment')
      onUpdate({ ...attempt, refundRequested: true })
    }} refundRequested={attempt.refundRequested}
    onPayDifference={() => onUpdate(newCardAttempt(), total - difference)} />
}
