import { DEMO } from './demo/mode'
import type { Snapshot } from './demo/snapshot'

export type Messenger = 'ELECTROMAGNETIC' | 'GRAVITATIONAL_WAVE' | 'NEUTRINO'
export type AlertType = 'INITIAL' | 'SUBSEQUENT' | 'UPDATE' | 'RETRACTION'

/** Angles are ICRS degrees. */
export interface SkyEvent {
  id: string
  mission: string
  externalId: string
  name: string | null
  instrument: string | null
  messenger: Messenger
  status: 'ACTIVE' | 'RETRACTED'
  test: boolean
  simulated: boolean
  classification: string | null
  triggerTime: string
  lastAlertTime: string
  ra: number | null
  dec: number | null
  errorRadius: number | null
  containment: number | null
  /** Expected rate of equally significant noise, in Hz. */
  falseAlarmRate: number | null
  revisionCount: number
}

export interface EventPage {
  events: SkyEvent[]
  next: string | null
}

export interface Revision {
  id: number
  alertType: AlertType
  recordNumber: number | null
  alertTime: string
  storedAt: string
  ra: number | null
  dec: number | null
  errorRadius: number | null
  classification: string | null
}

export interface RelatedEvent {
  event: SkyEvent
  positionsAgree: boolean | null
  separation: number | null
}

export interface EventDetail {
  event: SkyEvent
  revisions: Revision[]
  related: RelatedEvent[]
}

export interface WatchInput {
  name: string
  mission: string | null
  messenger: Messenger | null
  ra: number | null
  dec: number | null
  radius: number | null
}

export interface Watch extends WatchInput {
  id: string
}

export interface Notification {
  id: number
  watchId: string
  watchName: string
  eventId: string
  mission: string
  eventName: string
  alertType: AlertType
  createdAt: string
}

export interface NewsItem {
  source: string
  title: string
  summary: string
  link: string
  publishedAt: string
}

export interface EventFilter {
  messenger: Messenger | null
  includeTests: boolean
}

const WATCHER_KEY = 'skyburst.watcher'

/** A random identifier kept in this browser. It separates visitors without asking for an account. */
function watcherId(): string {
  let id = localStorage.getItem(WATCHER_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(WATCHER_KEY, id)
  }
  return id
}

async function answerFromSnapshot(path: string): Promise<Response> {
  const [{ answer }, { default: snapshot }] = await Promise.all([
    import('./demo/answer'),
    import('./demo/snapshot.json'),
  ])
  return answer(snapshot as unknown as Snapshot, path)
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const response = await (DEMO ? answerFromSnapshot(path) : fetch(path, init))
  if (!response.ok) {
    const problem = (await response.json().catch(() => null)) as { detail?: string } | null
    throw new Error(problem?.detail ?? `Request failed with status ${response.status}`)
  }
  return response
}

async function getJson<T>(path: string, init?: RequestInit): Promise<T> {
  return (await (await request(path, init)).json()) as T
}

const asWatcher = () => ({ 'X-Watcher-Id': watcherId() })

export function fetchEvents(filter: EventFilter, after?: string): Promise<EventPage> {
  const query = new URLSearchParams({ includeTests: String(filter.includeTests) })
  if (filter.messenger) query.set('messenger', filter.messenger)
  if (after) query.set('after', after)
  return getJson(`/api/events?${query}`)
}

export const fetchEvent = (id: string): Promise<EventDetail> => getJson(`/api/events/${id}`)

const rawNoticePath = (eventId: string, revisionId: number | string) =>
  `/api/events/${eventId}/revisions/${revisionId}/raw`

/** Where a visitor can read the original notice. */
export const rawNoticeUrl = (eventId: string, revisionId: number) =>
  DEMO ? `/notices/${eventId}/${revisionId}` : rawNoticePath(eventId, revisionId)

export const fetchRawNotice = (eventId: string, revisionId: string): Promise<Record<string, unknown>> =>
  getJson(rawNoticePath(eventId, revisionId))

/** Where events come from. `lastContact` is null while it is unknown, and the time of saving for a snapshot. */
export interface Source {
  mode: 'REPLAY' | 'GCN' | 'SNAPSHOT'
  lastContact: string | null
  /** Time of the oldest event. Only a snapshot has it. */
  firstEvent?: string
}

export const fetchSource = (): Promise<Source> => getJson('/api/source')

export const fetchNews = (): Promise<NewsItem[]> => getJson('/api/news')

export const fetchWatches = (): Promise<Watch[]> => getJson('/api/watches', { headers: asWatcher() })

export const fetchNotifications = (): Promise<Notification[]> =>
  getJson('/api/notifications', { headers: asWatcher() })

export const addWatch = (watch: WatchInput): Promise<Watch> =>
  getJson('/api/watches', {
    method: 'POST',
    headers: { ...asWatcher(), 'Content-Type': 'application/json' },
    body: JSON.stringify(watch),
  })

export async function removeWatch(id: string): Promise<void> {
  await request(`/api/watches/${id}`, { method: 'DELETE', headers: asWatcher() })
}
