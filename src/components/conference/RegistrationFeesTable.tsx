import { conferenceDates, formatConferenceDate } from '../../data/conferenceDates'
import noticeIcon from '../../assets/icons/publication/important-notice.svg'
import { LockKeyhole } from 'lucide-react'
import type { RegistrationFeeState } from '../../hooks/useRegistrationFees'
import ActionLink from '../ui/ActionLink'
import './RegistrationFeesTable.css'

type RegistrationFeesTableProps = Readonly<{
  labelledBy: string
  rates: RegistrationFeeState
  returnTo: 'home-fees' | 'fees'
}>

const columns = [
  { label: 'Egyptian Participants', currency: 'EGP' },
  { label: 'International Participants', currency: 'USD' },
] as const

export default function RegistrationFeesTable({ labelledBy, rates, returnTo }: RegistrationFeesTableProps) {
  const { fees, status, retry } = rates
  const available = fees.filter(fee => fee.EGP || fee.USD)
  return (
    <div className="fees-panel">
      {status === 'guest' && <div className="fees-guest">
        <div className="fees-guest__categories">
          {fees.map(fee => <div key={fee.id}>
            <h3 className="fee-name">{fee.name}</h3>
            <p className="fee-description">{fee.description}</p>
          </div>)}
        </div>
        <ActionLink label="Sign in to view current fees" href={`#/account?returnTo=${returnTo}`}
          leadingIcon={<LockKeyhole size={17} aria-hidden="true" />} className="fees-guest__link" />
      </div>}
      {status === 'loading' && <p className="fees-message" role="status">Loading registration fees…</p>}
      {status === 'error' && <div className="fees-message">
        <p role="alert">We couldn’t load the registration fees.</p>
        <button type="button" onClick={retry}>Try again</button>
      </div>}
      {status === 'ready' && (available.length === 0
        ? <p className="fees-message" role="status">No registration fees are currently available.</p>
        : <table className="fees-table" aria-labelledby={labelledBy} role="table">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">Registration Category</th>
                {columns.map(({ label, currency }) => (
                  <th key={currency} scope="col" role="columnheader">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup">
              {available.map(fee => (
                <tr key={fee.id} data-category={fee.id} role="row">
                  <th scope="row" role="rowheader">
                    <span className="fee-name">{fee.name}</span>
                    <span className="fee-description">{fee.description}</span>
                  </th>
                  {columns.map(({ label, currency }) => (
                    <td key={currency} role="cell">
                      <span className="fee-mobile-label" aria-hidden="true">{label}</span>
                      {fee[currency] ? <span className="fee-amount">{fee[currency]}</span> : <span>Unavailable</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>)}
      <aside className="fees-deadline" aria-label="Registration deadline">
        <img src={noticeIcon} width={24} height={24} alt="" />
        <p>
          Registration Deadline for Accepted Authors:{' '}
          <time dateTime={conferenceDates.authorRegistrationDeadline}>
            {formatConferenceDate(conferenceDates.authorRegistrationDeadline)}
          </time>
        </p>
      </aside>
    </div>
  )
}
