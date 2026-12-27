import type { Snapshot } from './snapshot'

let loading: Promise<Snapshot> | undefined

/** The newest saved events, or those that were part of the build when no newer ones can be reached. */
export const loadSnapshot = (): Promise<Snapshot> => (loading ??= newest().catch(built))

async function newest(): Promise<Snapshot> {
  const response = await fetch('/api/snapshot')
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`)
  const snapshot = (await response.json()) as Snapshot
  if (!snapshot.savedAt || !snapshot.events?.length) throw new Error('This is not a snapshot')
  return snapshot
}

const built = async () => (await import('./snapshot.json')).default as unknown as Snapshot
