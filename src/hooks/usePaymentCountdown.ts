import { useEffect, useState } from 'react'

/** Use the request deadline so a background tab also expires on time. */
export function usePaymentCountdown(expiresAt: number | null, onExpired: () => void) {
  const [now, setNow] = useState(Date.now)
  const seconds = expiresAt === null ? 0 : Math.max(0, Math.ceil((expiresAt - now) / 1000))
  useEffect(() => {
    if (expiresAt === null) return
    function tick() { setNow(Date.now()) }
    tick()
    const interval = window.setInterval(tick, 500)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [expiresAt])
  useEffect(() => {
    if (expiresAt !== null && seconds === 0) onExpired()
  }, [seconds, expiresAt, onExpired])
  return seconds
}

export function formatPaymentCountdown(seconds: number, showHours = true) {
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60]
  if (showHours) parts.unshift(Math.floor(seconds / 3600))
  return parts.map(part => String(part).padStart(2, '0')).join(':')
}
