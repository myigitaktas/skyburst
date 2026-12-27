import { useCallback } from 'react'
import { useParams } from 'react-router'
import { fetchRawNotice } from '../api'
import { useResource } from '../useResource'

/** Shows an original notice, which the full version serves as a plain file. */
export function NoticePage() {
  const { eventId = '', revisionId = '' } = useParams()
  const load = useCallback(() => fetchRawNotice(eventId, revisionId), [eventId, revisionId])
  const { data, error } = useResource(load, 0)
  return (
    <>
      <h2 className="page-title">Original notice</h2>
      {error && <p className="error">{error}</p>}
      {data && <pre className="notice">{wording(data)}</pre>}
    </>
  )
}

/** Notices in XML are kept inside a JSON object. */
const wording = (notice: Record<string, unknown>) =>
  typeof notice.voevent === 'string' ? notice.voevent : JSON.stringify(notice, null, 2)
