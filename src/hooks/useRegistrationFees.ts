import { createContext, useCallback, useContext } from 'react'
import { ApiError } from '../data/api'
import { loadAvailableFees, type FeeRate } from '../data/availableFees'
import { formatRegistrationAmount, registrationFees } from '../data/registrationFees'
import useDirectory from './useDirectory'

export const FeeSession = createContext<{
  token: string | null
  setToken: (token: null) => void
} | null>(null)

function formatRate(rates: FeeRate[], group: string, currency: 'EGP' | 'USD') {
  const matches = rates.filter(rate => rate.participant_group.toUpperCase() === group
    && rate.currency_code.toUpperCase() === currency)
  if (matches.length !== 1) return
  return formatRegistrationAmount(Number(matches[0].amount), currency)
}

function currentFees(rates: readonly FeeRate[]) {
  return registrationFees.map(({ amounts, id, name, description, detail, appliesTo }) => {
    const category = rates.filter(rate => {
      const code = rate.fee_code?.trim().toLowerCase().replace(/[ _]fee$/, '')
      if (code === 'publication' || code === 'participation') return code === id
      return rate.fee_name.trim().toLowerCase().replace(/ fee$/, '') === id
    })
    return {
      id, name, description, detail, appliesTo,
      EGP: formatRate(category, 'EGYPTIAN', 'EGP') ?? formatRegistrationAmount(amounts.EGP, 'EGP'),
      USD: formatRate(category, 'INTERNATIONAL', 'USD') ?? formatRegistrationAmount(amounts.USD, 'USD'),
    }
  })
}

export default function useRegistrationFees() {
  const session = useContext(FeeSession)
  const token = session?.token
  const setToken = session?.setToken
  const load = useCallback(async (signal: AbortSignal) => {
    if (!token) return []
    try {
      return await loadAvailableFees(token, signal)
    } catch (error) {
      if (!signal.aborted && error instanceof ApiError && error.status === 401) setToken?.(null)
      throw error
    }
  }, [token, setToken])
  const { directory, retry } = useDirectory(load)
  const status = token ? directory.status : 'guest'
  const fees = currentFees(token && directory.status === 'ready' ? directory.records : [])
  return { status, fees, retry }
}

export type RegistrationFeeState = ReturnType<typeof useRegistrationFees>
