import { useState, type FormEvent } from 'react'
import { Upload } from 'lucide-react'
import walletLogo from '../../assets/logos/payment/vodafone-cash.png'
import ActionLink from '../../components/ui/ActionLink'
import PaymentFormActions from '../../components/payment/PaymentFormActions'
import PaymentActionBar from '../../components/payment/PaymentActionBar'
import PaymentLayout from '../../components/payment/PaymentLayout'
import PaymentSummary from '../../components/payment/PaymentSummary'
import PaymentReference, { PaymentInstructions } from '../../components/payment/PaymentReference'
import { paymentRoutes } from '../../data/conferenceLinks'
import { getPaymentTotal, normalizeWalletPhone, validWalletPhone } from '../../data/paymentFlow'
import { formatRegistrationAmount } from '../../data/registrationFees'
import { demoMerchantNumber, type WalletAttempt } from '../../data/vodafoneCash'
import { usePaymentCountdown } from '../../hooks/usePaymentCountdown'
import './VodafonePayment.css'

type FormProps = Readonly<{
  attempt: WalletAttempt
  ids: readonly string[]
  onBack: () => void
  onCancel: (phone: string) => void
}>

function WalletPhoneField({ label, value, onChange, help }: Readonly<{ label: string; value: string; onChange: (value: string) => void; help?: string }>) {
  return <div>
    <label className="payment-field" htmlFor="wallet-phone">{label} *
      <input id="wallet-phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="01X XXX XXXX"
        value={value} required aria-describedby={help ? 'wallet-phone-hint' : undefined}
        onChange={event => {
          const number = event.target.value
          event.target.setCustomValidity(number && !validWalletPhone(number) ? 'For example, 01012345678.' : '')
          onChange(number)
        }} />
    </label>
    {help && <p className="wallet-help" id="wallet-phone-hint">{help}</p>}
  </div>
}

export function WalletEntryForm({ attempt, ids, onBack, onCancel, onPay, onManual }: FormProps & Readonly<{
  onPay: (phone: string) => void
  onManual: (phone: string) => void
}>) {
  const [phone, setPhone] = useState(attempt.phone)
  const due = getPaymentTotal(ids, 'EGP') - attempt.alreadyPaid
  function submit(event: FormEvent) {
    event.preventDefault()
    if (validWalletPhone(phone)) onPay(normalizeWalletPhone(phone))
  }
  return <PaymentLayout online step={5} title="Pay with Vodafone Cash" description="Enter a sample Egyptian mobile number to try the wallet payment.">
    <div className="payment-transfer__grid wallet-entry">
      <div className="payment-transfer__main">
        <form className="payment-panel payment-panel--shadow wallet-entry__panel" onSubmit={submit} aria-labelledby="wallet-entry-title">
          <header className="wallet-entry__header">
            <img className="wallet-brand" src={walletLogo} alt="Vodafone Cash" />
            <div>
              <h2 id="wallet-entry-title">Integrated wallet payment</h2>
            </div>
          </header>
          <WalletPhoneField label="Vodafone Cash wallet phone number" value={phone} onChange={setPhone} help="For example, 01012345678." />
          <ActionLink label={`Pay ${formatRegistrationAmount(due, 'EGP')} Now`} buttonType="submit" arrow />
          <div className="wallet-entry__divider">OR</div>
          <ActionLink label="Use manual transfer instead" variant="outline" onClick={() => onManual(validWalletPhone(phone) ? normalizeWalletPhone(phone) : '')} />
        </form>
        <PaymentFormActions onBack={onBack} onCancel={() => onCancel(validWalletPhone(phone) ? normalizeWalletPhone(phone) : '')} />
      </div>
      <PaymentSummary ids={ids} currency="EGP" online alreadyPaid={attempt.alreadyPaid} />
    </div>
  </PaymentLayout>
}

const instructions = [
  'Enter a sample sender number and transaction ID.',
  'Choose a sample receipt from your device.',
  'Submit the details to see the verification step.',
]
const receiptTypes: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', pdf: 'application/pdf' }
const receiptHint = 'JPG, PNG or PDF • Max 5 MB'
function validReceipt(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase() ?? ''
  const mime = receiptTypes[extension]
  return Boolean(mime && (!file.type || file.type === mime) && file.size > 0 && file.size <= 5 * 1024 * 1024)
}

export function ManualTransferForm({ attempt, ids, onBack, onCancel, onSubmit, onExpired }: FormProps & Readonly<{
  onSubmit: (phone: string) => void
  onExpired: () => void
}>) {
  const [phone, setPhone] = useState(attempt.phone)
  const [transactionId, setTransactionId] = useState('')
  const [receipt, setReceipt] = useState<File | null>(null)
  const remaining = usePaymentCountdown(attempt.expiresAt, onExpired)
  const due = getPaymentTotal(ids, 'EGP') - attempt.alreadyPaid
  function submit(event: FormEvent) {
    event.preventDefault()
    if (Date.now() >= attempt.expiresAt) { onExpired(); return }
    if (validWalletPhone(phone) && transactionId.trim() && receipt) {
      onSubmit(normalizeWalletPhone(phone))
    }
  }
  return <PaymentLayout online step={5} title="Submit Vodafone Cash Transfer" description="Use a sample transaction ID and receipt to try a manual transfer. No money transfer is needed.">
    <form className="payment-transfer wallet-manual" onSubmit={submit}>
      <div className="payment-transfer__grid">
        <div className="payment-transfer__main">
          <PaymentReference label="Vodafone Cash reference number" value={demoMerchantNumber} remaining={remaining} copyLabel="Copy number" keepCopyLabel />
          <PaymentInstructions steps={instructions} />
          <div className="wallet-manual__fields">
            <WalletPhoneField label="Sender phone number" value={phone} onChange={setPhone} />
            <label className="payment-field">Transaction ID *
              <input value={transactionId} required pattern={'.*\\S.*'} placeholder="As shown in your confirmation" onChange={event => setTransactionId(event.target.value)} />
            </label>
          </div>
          <div>
            <label className="wallet-upload">
              <Upload size={24} aria-hidden="true" />
              <span>Upload Payment Receipt</span>
              <span className="wallet-upload__hint" id="wallet-receipt-hint">{receipt ? receipt.name : receiptHint}</span>
              <input type="file" required aria-label="Upload Payment Receipt" accept=".jpg,.jpeg,.png,.pdf" aria-describedby="wallet-receipt-hint"
                onChange={event => {
                  const file = event.target.files?.[0]
                  const invalid = file && !validReceipt(file)
                  event.target.setCustomValidity(invalid ? receiptHint : '')
                  setReceipt(file && !invalid ? file : null)
                  if (invalid) {
                    event.target.value = ''
                    event.target.reportValidity()
                  }
                }} />
            </label>
          </div>
        </div>
        <PaymentSummary ids={ids} currency="EGP" online alreadyPaid={attempt.alreadyPaid} />
      </div>
      <PaymentActionBar amount={due} currency="EGP" backHref={paymentRoutes.method} onBack={onBack} backLabel="Back to Payment Methods" backArrow>
        <button type="button" className="action-link payment-transfer__cancel" onClick={() => onCancel(validWalletPhone(phone) ? normalizeWalletPhone(phone) : '')}>Cancel Payment</button>
        <ActionLink label="Submit Payment Details" buttonType="submit" className="payment-transfer__check" disabled={!remaining} />
      </PaymentActionBar>
    </form>
  </PaymentLayout>
}
