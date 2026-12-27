import type { EventDetail, NewsItem } from '../api'

/** What `scripts/save-snapshot.mjs` saved from a running Skyburst. */
export interface Snapshot {
  savedAt: string
  /** Newest first. */
  events: EventDetail[]
  /** Original notices by the id of their revision. */
  notices: Record<string, unknown>
  news: NewsItem[]
}
