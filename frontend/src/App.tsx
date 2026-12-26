import { useCallback, useEffect, useState } from 'react'
import {
  fetchEvents,
  fetchNotifications,
  fetchWatches,
  type EventFilter,
  type Messenger,
  type SkyEvent,
} from './api'
import { EventDetailPanel } from './events/EventDetailPanel'
import { EventList } from './events/EventList'
import { MESSENGERS } from './format'
import { SkyMap } from './sky/SkyMap'
import { useLiveVersion } from './useLiveVersion'
import { useResource } from './useResource'
import { WatchPanel } from './watches/WatchPanel'

export function App() {
  const { version, connected } = useLiveVersion()
  const now = useNow()
  const [filter, setFilter] = useState<EventFilter>({ messenger: null, includeTests: false })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [watchVersion, setWatchVersion] = useState(0)

  const loadEvents = useCallback(() => fetchEvents(filter), [filter])
  const page = useResource(loadEvents, version)
  const older = useOlderEvents(filter)
  const watches = useResource(fetchWatches, watchVersion)
  const notifications = useResource(fetchNotifications, version + watchVersion)

  const newest = page.data?.events ?? []
  const events = merge(newest, older.events)
  const next = older.next === undefined ? page.data?.next : older.next
  const selected = events.find((event) => event.id === selectedId) ?? null

  return (
    <>
      <header>
        <h1>Skyburst</h1>
        <p>Gamma-ray bursts, neutrinos, gravitational waves and other brief cosmic events, as they are reported.</p>
        <span className={connected ? 'connection live' : 'connection'} role="status">
          {connected ? 'Live' : 'Reconnecting'}
        </span>
      </header>
      {events.some((event) => event.simulated) && (
        <p className="notice">
          Events marked “Simulated” are invented for demonstration. They are not real observations.
        </p>
      )}
      <main>
        <div className="sky-column">
          <SkyMap
            events={events}
            watches={watches.data ?? []}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          {selectedId && (
            <EventDetailPanel
              key={selectedId}
              eventId={selectedId}
              version={version}
              onSelect={setSelectedId}
              onClose={() => setSelectedId(null)}
            />
          )}
        </div>
        <div className="side-column">
          <section className="panel" aria-label="Events">
            <h2>Events</h2>
            <Filters filter={filter} onChange={setFilter} />
            {page.error && <p className="error">{page.error}</p>}
            {older.error && <p className="error">{older.error}</p>}
            {page.data && events.length === 0 && <p className="muted">No events yet.</p>}
            <EventList events={events} now={now} selectedId={selectedId} onSelect={setSelectedId} />
            {next && (
              <button type="button" className="link" onClick={() => older.load(next)}>
                Show older events
              </button>
            )}
          </section>
          <WatchPanel
            watches={watches.data ?? []}
            notifications={notifications.data ?? []}
            selected={selected}
            now={now}
            onChange={() => setWatchVersion((previous) => previous + 1)}
            onSelect={setSelectedId}
          />
        </div>
      </main>
      <footer>
        Data from the{' '}
        <a href="https://gcn.nasa.gov" target="_blank" rel="noreferrer">
          General Coordinates Network
        </a>
        . Skyburst is an independent project and is not affiliated with NASA.
      </footer>
    </>
  )
}

interface FiltersProps {
  filter: EventFilter
  onChange: (filter: EventFilter) => void
}

function Filters({ filter, onChange }: FiltersProps) {
  return (
    <div className="filters">
      <select
        aria-label="Signal"
        value={filter.messenger ?? ''}
        onChange={(change) =>
          onChange({ ...filter, messenger: (change.target.value || null) as Messenger | null })
        }
      >
        <option value="">Every signal</option>
        {Object.entries(MESSENGERS).map(([messenger, { label }]) => (
          <option key={messenger} value={messenger}>
            {label}
          </option>
        ))}
      </select>
      <label>
        <input
          type="checkbox"
          checked={filter.includeTests}
          onChange={(change) => onChange({ ...filter, includeTests: change.target.checked })}
        />
        Include test notices
      </label>
    </div>
  )
}

interface OlderEvents {
  filter: EventFilter
  events: SkyEvent[]
  /** Undefined until the first older page was loaded. */
  next: string | null | undefined
  error: string | null
}

/** Pages loaded on request. They are dropped when the filter changes. */
function useOlderEvents(filter: EventFilter) {
  const empty: OlderEvents = { filter, events: [], next: undefined, error: null }
  const [state, setState] = useState(empty)
  const current = state.filter === filter ? state : empty

  async function load(after: string) {
    try {
      const page = await fetchEvents(filter, after)
      setState({ filter, events: merge(current.events, page.events), next: page.next, error: null })
    } catch (cause) {
      setState({ ...current, error: cause instanceof Error ? cause.message : 'Request failed' })
    }
  }

  return { events: current.events, next: current.next, error: current.error, load }
}

/** New events push others from the first page into the older ones, so an event can be in both. */
function merge(preferred: SkyEvent[], others: SkyEvent[]): SkyEvent[] {
  const known = new Set(preferred.map((event) => event.id))
  return [...preferred, ...others.filter((event) => !known.has(event.id))]
}

function useNow(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 5_000)
    return () => clearInterval(timer)
  }, [])
  return now
}
