import { useEffect, useState } from 'react'
import { DEMO } from './demo/mode'

const SETTLE_MS = 250
const FALLBACK_REFRESH_MS = 60_000

/**
 * A number that rises when the server announces a change. Several changes in quick succession count as one, and
 * a slow timer covers announcements that were missed while disconnected.
 */
export function useLiveVersion(): { version: number; connected: boolean } {
  const [version, setVersion] = useState(0)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (DEMO) return // a snapshot never changes
    let settling: ReturnType<typeof setTimeout> | undefined
    const bump = () => setVersion((previous) => previous + 1)
    const bumpSoon = () => {
      clearTimeout(settling)
      settling = setTimeout(bump, SETTLE_MS)
    }

    const stream = new EventSource('/api/stream')
    stream.onopen = () => {
      setConnected(true)
      bumpSoon()
    }
    stream.onerror = () => setConnected(false) // the browser reconnects by itself
    stream.addEventListener('event-changed', bumpSoon)
    const refresh = setInterval(bump, FALLBACK_REFRESH_MS)

    return () => {
      stream.close()
      clearInterval(refresh)
      clearTimeout(settling)
    }
  }, [])

  return { version, connected }
}
