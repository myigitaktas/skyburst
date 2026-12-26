import type { SkyEvent } from '../api'

export function Badges({ event }: { event: SkyEvent }) {
  return (
    <span className="badges">
      {event.status === 'RETRACTED' && <span className="badge warning">Retracted</span>}
      {event.simulated && <span className="badge">Simulated</span>}
      {event.test && <span className="badge">Test</span>}
    </span>
  )
}
