import ActionLink from '../../components/ui/ActionLink'
import PaymentLayout from '../../components/payment/PaymentLayout'
import PaymentMethodCard from '../../components/payment/PaymentMethodCard'
import PaymentActionBar from '../../components/payment/PaymentActionBar'
import { paymentMethods, isMethodAvailable, type PaymentMethodId } from '../../data/paymentMethods'
import { getPaymentTotal, type PaymentCurrency } from '../../data/paymentFlow'
import { paymentRoutes } from '../../data/conferenceLinks'
import './PaymentMethodPage.css'

type Props = Readonly<{ currency: PaymentCurrency; selectedIds: readonly string[]; method: PaymentMethodId | null; alreadyPaid?: number; onChange: (method: PaymentMethodId) => void; onContinue: () => void; onBack?: () => void }>
export default function PaymentMethodPage({ currency, selectedIds, method, alreadyPaid = 0, onChange, onContinue, onBack }: Props) {
  const canContinue = paymentMethods.some(item => item.id === method && isMethodAvailable(item, currency))
  return <PaymentLayout step={4} title="Select Payment Method" description="Choose the secure payment option that works best for you.">
    <form className="payment-method-page" onSubmit={event => { event.preventDefault(); if (canContinue) onContinue() }}>
      <div className="payment-method-page__options">
        <fieldset className="payment-method-page__grid" aria-label="Payment method">
          {paymentMethods.map(item => <PaymentMethodCard key={item.id} method={item} selected={item.id === method} available={isMethodAvailable(item, currency)} onSelect={() => onChange(item.id)} />)}
        </fieldset>
        <p className="payment-method-page__security"><span className="payment-method-page__security-icon" aria-hidden="true" /> <span>Use test payment details. No money will be collected.</span></p>
      </div>
      <PaymentActionBar amount={getPaymentTotal(selectedIds, currency) - alreadyPaid} currency={currency} backHref={paymentRoutes.summary} onBack={onBack}>
        <ActionLink label="Continue" buttonType="submit" disabled={!canContinue} arrow />
      </PaymentActionBar>
    </form>
  </PaymentLayout>
}
