import type { Source } from '../api'
import { REPOSITORY } from '../demo/mode'
import { ago, clock, day } from '../format'

const SILENT_AFTER_MS = 5 * 60_000

/** Says whether events are real. A quiet sky and a broken connection look the same on the map, so it tells them apart. */
export function SourceNote({ source, now }: { source: Source; now: number }) {
  if (source.mode === 'REPLAY') {
    return <span>These events are invented for demonstration. They are not real observations.</span>
  }
  if (source.mode === 'SNAPSHOT' && source.firstEvent && source.lastContact) {
    return (
      <span>
        Real alerts since {day(source.firstEvent)}, passed on by NASA. This demo is a copy, last updated on{' '}
        {day(source.lastContact)} at {clock(source.lastContact)}. The{' '}
        <a href={REPOSITORY} target="_blank" rel="noreferrer">
          full version
        </a>{' '}
        receives alerts within seconds.
      </span>
    )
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
