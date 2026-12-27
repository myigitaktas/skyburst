import type { Source } from '../api'
import { ago } from '../format'

const SILENT_AFTER_MS = 5 * 60_000

/** Says whether events are real. A quiet sky and a broken connection look the same on the map, so it tells them apart. */
export function SourceNote({ source, now }: { source: Source; now: number }) {
  if (source.mode === 'REPLAY') {
    return <span>These events are invented for demonstration. They are not real observations.</span>
  }
  if (!source.lastContact) {
    return <span className="error">Waiting for contact with NASA. New events cannot arrive yet.</span>
  }
  if (now - Date.parse(source.lastContact) > SILENT_AFTER_MS) {
    return (
      <span className="error">
        No contact with NASA since {ago(source.lastContact, now)}. Events that happen meanwhile will follow later.
      </span>
    )
  }
  return <span>Real alerts from observatories, passed on by NASA. Often hours go by between two of them.</span>
}
