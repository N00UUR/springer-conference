import securePaymentIcon from '../../assets/icons/payment/secure-payment.svg'
import { formatRegistrationAmount } from '../../data/registrationFees'
import { getPaymentTotal, getSelectedFees, type PaymentCurrency } from '../../data/paymentFlow'
import { PaymentAmount } from './PaymentFeeVisual'
import PaymentNotice from './PaymentNotice'
import './PaymentSummary.css'

export default function PaymentSummary({ ids, currency, alreadyPaid = 0, online = false }: Readonly<{ ids: readonly string[]; currency: PaymentCurrency; alreadyPaid?: number; online?: boolean }>) {
  const fees = getSelectedFees(ids)
  const hasPublication = ids.includes('publication')
  const hasParticipation = ids.includes('participation')
  const hasBothFees = hasPublication && hasParticipation
  return <aside className="payment-summary" aria-label="Payment summary">
    <h2>PAYMENT SUMMARY</h2>
    <dl className="payment-summary__fees">{fees.map(fee => <div key={fee.id}><dt>{fee.name.replace(/ Fee$/, ' fee')}</dt><dd>{formatRegistrationAmount(fee.amounts[currency], currency)}</dd></div>)}
      {alreadyPaid > 0 && <div><dt>{online ? 'Received amount' : 'Already paid'}</dt><dd>{!online && '−'}{formatRegistrationAmount(alreadyPaid, currency)}</dd></div>}
    </dl>
    <div className="payment-summary__total"><span>{alreadyPaid ? (online ? 'Difference' : 'BALANCE DUE') : 'TOTAL'}</span><PaymentAmount amount={getPaymentTotal(ids, currency) - alreadyPaid} currency={currency} /></div>
    {!online && hasParticipation && !hasPublication && <PaymentNotice compact>The publication fee applies per accepted paper.</PaymentNotice>}
    {!online && hasPublication && !hasParticipation && <p className="payment-summary__status payment-summary__status--neutral">Publication fee selected</p>}
    {(online || hasBothFees) && <p className="payment-summary__status payment-summary__status--success"><img src={securePaymentIcon} alt="" width={24} height={24} />Protected, secure payment</p>}
  </aside>
}
