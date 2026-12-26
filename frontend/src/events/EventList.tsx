import type { SkyEvent } from '../api'
import { MESSENGERS, ago, eventTitle } from '../format'
import { MessengerIcon } from '../sky/SkyMap'
import { Badges } from './Badges'

interface Props {
  events: SkyEvent[]
  now: number
  selectedId: string | null
  onSelect: (id: string) => void
}

export function EventList({ events, now, selectedId, onSelect }: Props) {
  return (
    <ul className="event-list">
      {events.map((event) => (
        <li key={event.id}>
          <button
            type="button"
            aria-pressed={event.id === selectedId}
            className={event.status === 'RETRACTED' ? 'retracted' : undefined}
            onClick={() => onSelect(event.id)}
          >
            <MessengerIcon messenger={event.messenger} />
            <span className="event-name">{eventTitle(event)}</span>
            <span className="event-time">{ago(event.triggerTime, now)}</span>
            <span className="event-source">
              {event.mission}, {MESSENGERS[event.messenger].label.toLowerCase()}
              {event.ra === null && ', no position'}
            </span>
            <Badges event={event} />
          </button>
        </li>
      ))}
    </ul>
  )
}
