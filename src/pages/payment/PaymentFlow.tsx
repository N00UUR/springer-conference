import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { paymentRoutes } from '../../data/conferenceLinks'
import { formatPaymentDate, paymentSteps, receiptFeeType, initialParticipant, initialResearchPaperDetails, getCurrency, getPaymentTotal, type Participant, type ResearchPaperDetails } from '../../data/paymentFlow'
import { createFawryPreview, formatFawryPreviewReference, isMethodAvailable, paymentMethods, type FawryPreview, type PaymentMethodId } from '../../data/paymentMethods'
import { fawryPreviewPrefix, getFawryRoute } from '../../data/fawryStatuses'
import { isPaymentStatus, type PaymentStatus } from '../../data/paymentStatuses'
import { previewFees, previewPaperDetails, previewParticipant } from '../../data/paymentReview'
import PaymentRegistrationPage from './PaymentRegistrationPage'
import FeeSelectionPage from './FeeSelectionPage'
import OrderSummaryPage from './OrderSummaryPage'
import PaymentMethodPage from './PaymentMethodPage'
import FawryPaymentPage from './FawryPaymentPage'
import PaymentStatusPage from './PaymentStatusPage'
import VodafoneCashFlow from './VodafoneCashFlow'
import { newWalletAttempt, walletFixture, walletPreviewScreen, type WalletAttempt } from '../../data/vodafoneCash'
import CardPaymentFlow from './CardPaymentFlow'
import { cardFixture, newCardAttempt, visaPreviewFrame, visaPreviewPrefix, type CardAttempt } from '../../data/cardPayment'

const statusRoutes: Partial<Record<string, PaymentStatus>> = {
  [paymentRoutes.pending]: 'pending',
  [paymentRoutes.canceled]: 'canceled',
  [paymentRoutes.expired]: 'expired',
  [paymentRoutes.interrupted]: 'connection-error',
  [paymentRoutes.success]: 'success',
}

function MethodPreview({ selected, onBack, onContinue }: Readonly<{
  selected: boolean
  onBack: () => void
  onContinue: (method: PaymentMethodId) => void
}>) {
  const [method, setMethod] = useState<PaymentMethodId | null>(selected ? 'card' : null)
  return <PaymentMethodPage currency="EGP" selectedIds={previewFees} method={method}
    onChange={setMethod} onBack={onBack} onContinue={() => { if (method) onContinue(method) }} />
}

export default function PaymentFlow({ hash, account }: Readonly<{ hash: string; account: ReactNode }>) {
  const isPreview = hash.startsWith(fawryPreviewPrefix)
  const [previewStarted, setPreviewStarted] = useState(isPreview)
  if (isPreview && !previewStarted) setPreviewStarted(true)
  const previewStepMatch = /^#\/payment\/preview\/step-(0[1-5])$/.exec(hash)
  const previewStep = previewStepMatch?.[1] ?? null
  // Opening a different numbered design frame starts its own example order.
  // Navigating within that order (including Back) keeps the current attempt.
  const [entryStep, setEntryStep] = useState(previewStep)
  if (previewStep && previewStep !== entryStep) setEntryStep(previewStep)
  if (!previewStarted && !isPreview) return account
  return <><p role="note">Design preview · Simulated payments</p>
    <PaymentJourney key={entryStep ?? 'checkout'} hash={hash} previewStep={previewStep} /></>
}

function PaymentJourney({ hash, previewStep }: Readonly<{ hash: string; previewStep: string | null }>) {
  const previewStepNumber = Number(previewStep ?? '0')
  const previewKey = hash.startsWith(fawryPreviewPrefix) ? hash.slice(fawryPreviewPrefix.length) : ''
  const previewStatus = isPaymentStatus(previewKey) ? previewKey : null

  const walletScreen = walletPreviewScreen(hash)
  const walletExample = useMemo(() => walletScreen ? walletFixture(walletScreen) : null, [walletScreen])
  const cardFrame = visaPreviewFrame(hash)
  const methodFrame = cardFrame === 'methods' || cardFrame === 'selected'
  const cardExample = cardFrame && !methodFrame ? cardFixture(cardFrame) : undefined
  const [card, setCard] = useState<CardAttempt>(newCardAttempt)
  const [walletState, setWalletState] = useState<Omit<WalletAttempt, 'alreadyPaid'>>(newWalletAttempt)
  const [alreadyPaid, setAlreadyPaid] = useState(0)
  const wallet = { ...walletState, alreadyPaid }
  function updateWallet({ alreadyPaid: credit, ...next }: WalletAttempt) {
    setWalletState(next)
    setAlreadyPaid(credit)
  }

  const [participant, setParticipant] = useState<Participant>(() => previewStepNumber >= 2 ? previewParticipant : initialParticipant)
  const [registrationComplete, setRegistrationComplete] = useState(previewStepNumber >= 2)
  const [selectedIds, setSelectedIds] = useState<string[]>(() => previewStepNumber >= 3 ? [...previewFees] : [])
  const [feesComplete, setFeesComplete] = useState(previewStepNumber >= 3)
  const [paperDetails, setPaperDetails] = useState<ResearchPaperDetails>(() => previewStepNumber >= 3 ? previewPaperDetails : initialResearchPaperDetails)
  const [method, setMethod] = useState<PaymentMethodId | null>(() => previewStepNumber >= 5 ? 'fawry' : null)
  const [preview, setPreview] = useState<FawryPreview | null>(() => previewStepNumber >= 5 ? createFawryPreview() : null)
  const [fawryRefundRequested, setFawryRefundRequested] = useState(false)

  const currency = getCurrency(participant.country)
  const activeMethod = paymentMethods.find(item => item.id === method && isMethodAvailable(item, currency))

  function resolveRoute(requested: string): string {
    if (previewStatus || walletScreen || cardFrame) return hash
    if (activeMethod?.id === 'fawry' && preview?.status === 'success') return paymentRoutes.success
    if (activeMethod?.id === 'card' && card.screen === 'success') return paymentRoutes.confirmation
    if (activeMethod?.id === 'vodafone' && wallet.screen === 'success') return paymentRoutes.confirmation
    if (alreadyPaid > 0 && (requested === paymentRoutes.registration || requested === paymentRoutes.fees)) return paymentRoutes.summary
    if (!registrationComplete || requested === paymentRoutes.registration) return paymentRoutes.registration
    if (!feesComplete || requested === paymentRoutes.fees) return paymentRoutes.fees
    if (requested === paymentRoutes.method) return paymentRoutes.method
    if (requested !== paymentRoutes.confirmation && !statusRoutes[requested]) return paymentRoutes.summary
    if (!activeMethod) return paymentRoutes.method
    if (activeMethod.id !== 'fawry') return paymentRoutes.confirmation
    return preview ? getFawryRoute(preview) : paymentRoutes.method
  }
  const requested = previewStep ? paymentSteps[previewStepNumber - 1].route : hash
  const route = resolveRoute(requested)

  useEffect(() => {
    if (!previewStatus && !previewStep && hash !== route && window.location.hash === hash) {
      window.location.replace(route)
    }
  }, [hash, route, previewStatus, previewStep])

  function resetAttempt(nextMethod: PaymentMethodId | null = null, credit = 0) {
    updateWallet({ ...newWalletAttempt(), alreadyPaid: credit })
    setCard(newCardAttempt())
    setPreview(null)
    setMethod(nextMethod)
    setFawryRefundRequested(false)
  }

  function invalidateFees() {
    setFeesComplete(false)
    resetAttempt()
  }

  function startReviewOrder(nextMethod: PaymentMethodId | null = null, credit = 0) {
    resetAttempt(nextMethod, credit)
    setParticipant(previewParticipant)
    setRegistrationComplete(true)
    setSelectedIds([...previewFees])
    setPaperDetails(previewPaperDetails)
    setFeesComplete(true)
  }

  function retryFawry(credit = 0) {
    if (previewStatus) startReviewOrder('fawry', credit)
    setPreview(createFawryPreview())
    window.location.hash = paymentRoutes.confirmation
  }

  function showFawryAttempt(next: FawryPreview) {
    setPreview(next)
    window.location.hash = getFawryRoute(next)
  }

  function checkFawryStatus(attempt: FawryPreview) {
    if (Date.now() >= attempt.expiresAt) {
      window.location.hash = paymentRoutes.expired
    } else if (!navigator.onLine) {
      showFawryAttempt({ ...attempt, interrupted: true })
    } else if (attempt.status === 'pending') {
      showFawryAttempt({ ...attempt, status: 'success', paidAt: formatPaymentDate() })
    } else {
      showFawryAttempt({ ...attempt, status: 'pending' })
    }
  }

  function retryFawryConnection() {
    if (navigator.onLine && preview) showFawryAttempt({ ...preview, interrupted: false })
  }

  function changeMethod() {
    if (previewStatus || walletExample || cardFrame) startReviewOrder(null, walletExample?.alreadyPaid ?? 0)
    else resetAttempt(null, alreadyPaid)
    window.location.hash = paymentRoutes.method
  }

  function backToWalletMethods() {
    if (walletExample) startReviewOrder('vodafone', walletExample.alreadyPaid)
    else resetAttempt('vodafone', alreadyPaid)
    window.location.hash = paymentRoutes.method
  }

  if (walletExample) {
    return <VodafoneCashFlow key={walletScreen} ids={previewFees} attempt={walletExample} onBack={backToWalletMethods}
      onUpdate={next => {
        startReviewOrder('vodafone')
        updateWallet(next)
        window.location.hash = paymentRoutes.confirmation
      }}
      onChangeMethod={changeMethod} />
  }

  if (previewStatus) {
    const total = getPaymentTotal(previewFees, 'EGP')
    const difference = Math.min(250, total)
    const reference = formatFawryPreviewReference(7281)
    function checkPreviewStatus() {
      startReviewOrder('fawry')
      checkFawryStatus({
        ...createFawryPreview(),
        reference,
        status: previewStatus === 'pending' ? 'pending' : 'reference',
      })
    }

    return <PaymentStatusPage
      key={previewStatus}
      status={previewStatus}
      reference={reference}
      amount={total}
      difference={difference}
      onRetry={() => { if (previewStatus !== 'connection-error' || navigator.onLine) retryFawry() }}
      onChangeMethod={changeMethod}
      refundRequested={fawryRefundRequested}
      onSubmitRefund={() => {
        setFawryRefundRequested(true)
        window.location.hash = fawryPreviewPrefix + 'extra-payment'
      }}
      onRefund={() => { window.location.hash = `${fawryPreviewPrefix}refund` }}
      onCancelRefund={() => { window.location.hash = `${fawryPreviewPrefix}extra-payment` }}
      onPayDifference={() => retryFawry(total - difference)}
      onCheckStatus={checkPreviewStatus}
    />
  }

  if (route === paymentRoutes.registration) {
    return <PaymentRegistrationPage
      participant={participant}
      onChange={value => { setParticipant(value); setRegistrationComplete(false); invalidateFees() }}
      onContinue={() => { setRegistrationComplete(true); window.location.hash = paymentRoutes.fees }}
    />
  }

  if (route === paymentRoutes.fees) {
    return <FeeSelectionPage
      currency={currency}
      selectedIds={selectedIds}
      paperDetails={paperDetails}
      onChange={value => {
        setSelectedIds(value)
        invalidateFees()
      }}
      onPaperDetailsChange={value => {
        setPaperDetails(value)
        invalidateFees()
      }}
      onContinue={() => {
        setFeesComplete(true)
        window.location.hash = paymentRoutes.summary
      }}
    />
  }

  if (route === paymentRoutes.summary) return <OrderSummaryPage participant={participant} selectedIds={selectedIds} paperDetails={paperDetails} currency={currency} alreadyPaid={alreadyPaid} />

  if (methodFrame) {
    return <MethodPreview key={cardFrame} selected={cardFrame === 'selected'}
      onBack={() => startReviewOrder()}
      onContinue={value => {
        startReviewOrder(value)
        if (value === 'fawry') setPreview(createFawryPreview())
        window.location.hash = value === 'card' ? visaPreviewPrefix + 'details' : paymentRoutes.confirmation
      }} />
  }

  if (route === paymentRoutes.method) {
    return <PaymentMethodPage
      currency={currency}
      selectedIds={selectedIds}
      method={activeMethod?.id ?? null}
      alreadyPaid={alreadyPaid}
      onChange={value => resetAttempt(value, alreadyPaid)}
      onContinue={() => {
        if (!activeMethod) return
        if (activeMethod.id === 'fawry' && (!preview || preview.status === 'canceled' || preview.expiresAt <= Date.now())) {
          setPreview(createFawryPreview())
        }
        window.location.hash = paymentRoutes.confirmation
      }}
    />
  }

  const status: PaymentStatus | undefined = statusRoutes[route]
  if (status && preview) {
    return <PaymentStatusPage
      key={status}
      status={status}
      paymentDate={preview.paidAt}
      feeType={receiptFeeType(selectedIds, alreadyPaid)}
      reference={preview.reference}
      amount={getPaymentTotal(selectedIds, currency) - alreadyPaid}
      onRetry={status === 'connection-error' ? retryFawryConnection : () => retryFawry()}
      onChangeMethod={changeMethod}
      onCheckStatus={() => checkFawryStatus(preview)}
    />
  }

  if (cardExample || activeMethod?.id === 'card') {
    function leaveCardPreview() {
      if (cardExample) startReviewOrder('card')
    }
    const credit = cardExample ? 0 : alreadyPaid
    return <CardPaymentFlow key={cardFrame ?? 'checkout'} attempt={cardExample ?? card}
      ids={cardExample ? previewFees : selectedIds} currency={cardExample ? 'EGP' : currency}
      alreadyPaid={credit}
      onUpdate={(next, nextCredit = credit) => {
        leaveCardPreview()
        setCard(next)
        setAlreadyPaid(nextCredit)
        if (cardExample) window.location.hash = paymentRoutes.confirmation
      }}
      onBack={() => {
        leaveCardPreview()
        setCard(newCardAttempt())
        window.location.hash = paymentRoutes.method
      }}
      onChangeMethod={changeMethod} />
  }

  if (activeMethod?.id === 'vodafone') {
    return <VodafoneCashFlow ids={selectedIds} attempt={wallet} onUpdate={updateWallet} onBack={backToWalletMethods} onChangeMethod={changeMethod} />
  }

  if (activeMethod?.id === 'fawry' && preview) {
    return <FawryPaymentPage
      key={preview.reference}
      currency={currency}
      selectedIds={selectedIds}
      preview={preview}
      alreadyPaid={alreadyPaid}
      onCancel={() => {
        showFawryAttempt({ ...preview, status: 'canceled' })
      }}
      onCheckStatus={() => checkFawryStatus(preview)}
      onExpired={() => { window.location.hash = paymentRoutes.expired }}
    />
  }

  return null
}
