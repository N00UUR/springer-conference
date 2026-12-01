import { useEffect, useRef } from 'react'

export function usePaymentScreenFocus(screen: string) {
  const previous = useRef(screen)
  useEffect(() => {
    if (previous.current !== screen) {
      const heading = document.querySelector<HTMLElement>('.payment-main h1')
      heading?.setAttribute('tabindex', '-1')
      heading?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'instant' })
      previous.current = screen
    }
  }, [screen])
}
