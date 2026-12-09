import { useCallback, useState } from 'react'
import { ApiError } from '../../data/api'
import { loadAvailableFees } from '../../data/availableFees'
import useDirectory from '../../hooks/useDirectory'

type Props = { token: string; onSignOut: (message: string) => void }

function FeeList({ token, onSignOut }: Props) {
  const load = useCallback(async (signal: AbortSignal) => {
    try {
      return await loadAvailableFees(token, signal)
    } catch (error) {
      if (!signal.aborted && error instanceof ApiError && error.status === 401) {
        onSignOut('Your session has expired. Please sign in again.')
      }
      throw error
    }
  }, [token, onSignOut])
  const { directory, retry } = useDirectory(load)
  if (directory.status === 'loading') return <p role="status">Loading registration fees…</p>
  if (directory.status === 'error') return <div>
    <p role="alert">We couldn’t load the registration fees.</p>
    <button type="button" className="account-page__switch" onClick={retry}>Try again</button>
  </div>
  if (directory.status !== 'ready') return null
  if (!directory.records.length) return <p>No registration fees are currently available.</p>

  return <table className="account-fees__table" aria-label="Current registration fees">
    <thead><tr><th scope="col">Fee</th><th scope="col">Participant group</th><th scope="col">Amount</th></tr></thead>
    <tbody>{directory.records.map(rate => <tr key={rate.rate_id}>
      <th scope="row">{rate.fee_name}</th>
      <td className="account-fees__group">{rate.participant_group.toLowerCase().replaceAll('_', ' ')}</td>
      <td>{rate.amount} {rate.currency_code}</td>
    </tr>)}</tbody>
  </table>
}

export default function AccountFees(props: Props) {
  const [open, setOpen] = useState(false)
  return <details className="account-fees" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>View registration fees</summary>
    {open && <FeeList {...props} />}
  </details>
}
