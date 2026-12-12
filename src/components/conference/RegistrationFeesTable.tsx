import { conferenceDates, formatConferenceDate } from '../../data/conferenceDates'
import noticeIcon from '../../assets/icons/publication/important-notice.svg'
import type { RegistrationFeeState } from '../../hooks/useRegistrationFees'
import './RegistrationFeesTable.css'

type RegistrationFeesTableProps = Readonly<{
  labelledBy: string
  rates: RegistrationFeeState
}>

const columns = [
  { label: 'Egyptian Participants', currency: 'EGP' },
  { label: 'International Participants', currency: 'USD' },
] as const

export default function RegistrationFeesTable({ labelledBy, rates }: RegistrationFeesTableProps) {
  const { fees, status, retry } = rates
  return (
    <div className="fees-panel">
      {status === 'error' && <div className="fees-message">
        <p role="alert">Showing published fees. We couldn’t refresh the rates.</p>
        <button type="button" onClick={retry}>Try again</button>
      </div>}
      <table className="fees-table" aria-labelledby={labelledBy} role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Registration Category</th>
            {columns.map(({ label, currency }) => (
              <th key={currency} scope="col" role="columnheader">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {fees.map(fee => (
            <tr key={fee.id} data-category={fee.id} role="row">
              <th scope="row" role="rowheader">
                <span className="fee-name">{fee.name}</span>
                <span className="fee-description">{fee.description}</span>
              </th>
              {columns.map(({ currency }) => (
                <td key={currency} role="cell">
                  <span className="fee-amount">{fee[currency]}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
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
