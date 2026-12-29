import { useEffect } from 'react'
import { useRevalidator } from 'react-router'

const EVERY_MS = 10_000

/** Loads the page's data again from time to time, and when the visitor comes back to it. */
export function useAutoRefresh() {
  const { revalidate } = useRevalidator()
  useEffect(() => {
    const refresh = async () => {
      if (document.hidden) return
      // Without a connection the page stays as it is, instead of turning into an error.
      const isReachable = await fetch('/api/health').then((answer) => answer.ok, () => false)
      if (isReachable) await revalidate()
    }
    const onReturn = () => void refresh()
    const timer = setInterval(onReturn, EVERY_MS)
    document.addEventListener('visibilitychange', onReturn)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onReturn)
    }
  }, [revalidate])
}
