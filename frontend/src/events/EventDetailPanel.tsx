import { useCallback } from 'react'
import { fetchEvent } from '../api'
import { useResource } from '../useResource'
import { EventFacts } from './EventFacts'
import { NoticeHistory } from './NoticeHistory'
import { RelatedEvents } from './RelatedEvents'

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
          <NoticeHistory eventId={eventId} revisions={data.revisions} />
          <h3>Possibly related</h3>
          <RelatedEvents related={data.related} onSelect={onSelect} />
        </>
      )}
    </section>
  )
}
