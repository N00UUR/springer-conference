import { usePaymentScreenFocus } from '../../hooks/usePaymentScreenFocus'
import PaymentLayout from '../../components/payment/PaymentLayout'
import PaymentStatusCard from '../../components/payment/PaymentStatusCard'
import ActionLink from '../../components/ui/ActionLink'
import { getPaymentTotal, receiptFeeType, validWalletPhone } from '../../data/paymentFlow'
import {
  checkWalletStatus, newWalletAttempt, recordManualProof, startManualTransfer, startWalletApproval,
  type WalletAttempt,
} from '../../data/vodafoneCash'
import { formatPaymentCountdown, usePaymentCountdown } from '../../hooks/usePaymentCountdown'
import { ManualTransferForm, WalletEntryForm } from './VodafonePaymentForms'
import PaymentStatusPage from './PaymentStatusPage'

type FlowProps = Readonly<{
  attempt: WalletAttempt
  ids: readonly string[]
  onUpdate: (attempt: WalletAttempt) => void
  onBack: () => void
  onChangeMethod: () => void
}>

function ApprovalCard({ attempt, onUpdate, onChangeMethod }: Omit<FlowProps, 'ids' | 'onBack'>) {
  const timeout = attempt.screen === 'timeout'
  // A timed-out review link stays at 00:00 until Retry creates a new request.
  const remaining = usePaymentCountdown(timeout ? null : attempt.expiresAt, () => onUpdate({ ...attempt, screen: 'timeout' }))
  return <PaymentLayout online step={5} statusOnly>
    <PaymentStatusCard tone="pending" symbol="wallet" label="ACTION REQUIRED ON YOUR PHONE"
      title={timeout ? 'Payment request timed out' : 'Approve the payment request'}
      description={timeout ? 'The approval window has closed. Retry to start a new request.' : 'Select “I Approved the Request” to continue this test payment.'}>
      <p className="wallet-countdown" role="timer" aria-label="Approval time remaining">{formatPaymentCountdown(timeout ? 0 : remaining, false)}</p>
      <div className="payment-status-card__actions">
        {timeout ? <>
          <ActionLink label="Retry Request" onClick={() => onUpdate(startWalletApproval(attempt, attempt.phone))} />
          <ActionLink label="Change Payment Method" variant="outline" onClick={onChangeMethod} />
        </> : <ActionLink label="I Approved the Request" onClick={() => onUpdate(checkWalletStatus(attempt))} />}
      </div>
    </PaymentStatusCard>
  </PaymentLayout>
}

export default function VodafoneCashFlow({ attempt, ids, onUpdate, onBack, onChangeMethod }: FlowProps) {
  const { screen } = attempt
  usePaymentScreenFocus(screen)
  const formProps = {
    attempt, ids, onBack,
    onCancel: (phone: string) => onUpdate({ ...attempt, phone, screen: 'canceled' }),
  }
  if (screen === 'wallet') {
    return <WalletEntryForm {...formProps} onPay={phone => onUpdate(startWalletApproval(attempt, phone))}
      onManual={phone => onUpdate(startManualTransfer({ ...attempt, phone }))} />
  }
  if (screen === 'manual') {
    return <ManualTransferForm {...formProps} onSubmit={phone => onUpdate(recordManualProof(attempt, phone))}
      onExpired={() => onUpdate({ ...attempt, screen: 'expired' })} />
  }
  if (screen === 'approval' || screen === 'timeout') return <ApprovalCard attempt={attempt} onUpdate={onUpdate} onChangeMethod={onChangeMethod} />

  const feeType = receiptFeeType(ids, attempt.alreadyPaid)
  const orderTotal = getPaymentTotal(ids, 'EGP')
  const amount = orderTotal - attempt.alreadyPaid
  const difference = Math.min(250, amount)
  function retry() {
    if (screen === 'connection-error') {
      if (!navigator.onLine) return
      if (attempt.resumeAt) {
        onUpdate({ ...attempt, screen: attempt.resumeAt, resumeAt: undefined })
        return
      }
    }
    const next = { ...newWalletAttempt(), phone: validWalletPhone(attempt.phone) ? attempt.phone : '', alreadyPaid: attempt.alreadyPaid }
    onUpdate(attempt.mode === 'manual' ? startManualTransfer(next) : next)
  }
  return <PaymentStatusPage key={screen} status={screen} method="Vodafone Cash" amount={amount} difference={difference}
    reference={attempt.phone} paymentDate={attempt.paidAt} feeType={feeType}
    onRetry={retry} onChangeMethod={onChangeMethod}
    onCheckStatus={() => onUpdate(checkWalletStatus(attempt))}
    onRefund={() => onUpdate({ ...attempt, screen: 'refund' })}
    refundRequested={attempt.refundRequested}
    onSubmitRefund={() => onUpdate({ ...attempt, screen: 'extra-payment', refundRequested: true })}
    onCancelRefund={() => onUpdate({ ...attempt, screen: 'extra-payment' })}
    onPayDifference={() => onUpdate({ ...newWalletAttempt(), phone: validWalletPhone(attempt.phone) ? attempt.phone : '', alreadyPaid: orderTotal - difference })} />
}
