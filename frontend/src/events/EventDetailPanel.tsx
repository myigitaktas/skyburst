import { useCallback } from 'react'
import { fetchEvent, rawNoticeUrl, type RelatedEvent, type Revision } from '../api'
import { ALERT_TYPES, degrees, eventTitle, utc } from '../format'
import { useResource } from '../useResource'
import { EventFacts } from './EventFacts'

interface Props {
  eventId: string
  version: number
  onSelect: (id: string) => void
  onClose: () => void
}

export function EventDetailPanel({ eventId, version, onSelect, onClose }: Props) {
  const load = useCallback(() => fetchEvent(eventId), [eventId])
  const { data, error } = useResource(load, version)

  return (
    <section className="panel" aria-label="Event details">
      <button type="button" className="close" onClick={onClose} aria-label="Close details">
        ×
      </button>
      {error && <p className="error">{error}</p>}
      {data && (
        <>
          <EventFacts event={data.event} />
          <h3>Notices</h3>
          <History eventId={eventId} revisions={data.revisions} />
          <h3>Possibly related</h3>
          <Related related={data.related} onSelect={onSelect} />
        </>
      )}
    </section>
  )
}

function History({ eventId, revisions }: { eventId: string; revisions: Revision[] }) {
  return (
    <ol className="history">
      {revisions.map((revision) => (
        <li key={revision.id}>
          <strong>{ALERT_TYPES[revision.alertType]}</strong>
          <a href={rawNoticeUrl(eventId, revision.id)} target="_blank" rel="noreferrer">
            Original
          </a>
          <span>{utc(revision.alertTime)}</span>
          <span>
            {revision.errorRadius !== null
              ? `Located within ${degrees(revision.errorRadius)}`
              : revision.ra !== null
                ? 'Located'
                : 'No position'}
          </span>
        </li>
      ))}
    </ol>
  )
}

function Related({ related, onSelect }: { related: RelatedEvent[]; onSelect: (id: string) => void }) {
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
