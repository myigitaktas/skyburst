import { useCallback, type ReactNode } from 'react'
import { Link } from 'react-router'
import { fetchEvent, rawNoticeUrl, type RelatedEvent, type Revision, type SkyEvent } from '../api'
import { articleAbout } from '../encyclopedia/articles'
import { ALERT_TYPES, MESSENGERS, degrees, eventTitle, falseAlarm, position, utc } from '../format'
import { MessengerIcon } from '../sky/SkyMap'
import { useResource } from '../useResource'
import { Badges } from './Badges'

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
          <Facts event={data.event} />
          <h3>Notices</h3>
          <History eventId={eventId} revisions={data.revisions} />
          <h3>Possibly related</h3>
          <Related related={data.related} onSelect={onSelect} />
        </>
      )}
    </section>
  )
}

function Facts({ event }: { event: SkyEvent }) {
  const article = articleAbout(event)
  return (
    <>
      <h2>
        <MessengerIcon messenger={event.messenger} /> {eventTitle(event)}
      </h2>
      <Badges event={event} />
      <dl>
        <Fact label="Observed by">
          {event.mission}
          {event.instrument && ` (${event.instrument})`}
        </Fact>
        <Fact label="Signal">{MESSENGERS[event.messenger].label}</Fact>
        <Fact label="Triggered">{utc(event.triggerTime)}</Fact>
        <Fact label="Position">
          {event.ra !== null && event.dec !== null ? position(event.ra, event.dec) : 'Not reported'}
        </Fact>
        {event.errorRadius !== null && (
          <Fact label="Uncertainty">
            {degrees(event.errorRadius)} radius
            {event.containment !== null && ` (${Math.round(event.containment * 100)}% confidence)`}
          </Fact>
        )}
        {event.classification && <Fact label="Likely source">{event.classification}</Fact>}
        {event.falseAlarmRate !== null && (
          <Fact label="Noise like this">{falseAlarm(event.falseAlarmRate)}</Fact>
        )}
      </dl>
      <p>
        <Link to={`/encyclopedia/${article.slug}`}>What is this? Read about {article.title.toLowerCase()}</Link>
      </p>
    </>
  )
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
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
