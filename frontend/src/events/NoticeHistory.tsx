import { rawNoticeUrl, type Revision } from '../api'
import { ALERT_TYPES, degrees, utc } from '../format'

export function NoticeHistory({ eventId, revisions }: { eventId: string; revisions: Revision[] }) {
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
