import type { RelatedEvent } from '../api'
import { degrees, eventTitle } from '../format'

export function RelatedEvents({ related, onSelect }: { related: RelatedEvent[]; onSelect: (id: string) => void }) {
  if (related.length === 0) {
    return <p className="muted">Nothing compatible from other observatories within 500 seconds.</p>
  }
  return (
    <>
      <ul className="related">
        {related.map(({ event, positionsAgree, separation }) => (
          <li key={event.id}>
            <button type="button" className="link" onClick={() => onSelect(event.id)}>
              {event.mission} {eventTitle(event)}
            </button>
            <span>
              {positionsAgree && separation !== null
                ? `Same time and place, ${degrees(separation)} apart`
                : 'Same time, position unknown'}
            </span>
          </li>
        ))}
      </ul>
      <p className="muted">Compatible in time and position. That can still be a coincidence.</p>
    </>
  )
}
