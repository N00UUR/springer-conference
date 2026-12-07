import { useEffect, useState } from 'react'

type DirectoryState<T> =
  | { status: 'loading' | 'error' }
  | { status: 'ready'; records: readonly T[] }

export default function useDirectory<T>(load: (signal: AbortSignal) => Promise<readonly T[]>) {
  const [directory, setDirectory] = useState<DirectoryState<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal).then(
      records => {
        if (!controller.signal.aborted) setDirectory({ status: 'ready', records })
      },
      () => {
        if (!controller.signal.aborted) setDirectory({ status: 'error' })
      },
    )
    return () => controller.abort()
  }, [attempt, load])

  function retry() {
    setDirectory({ status: 'loading' })
    setAttempt(previous => previous + 1)
  }

  return { directory, retry }
}
