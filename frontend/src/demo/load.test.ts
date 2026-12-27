import { afterEach, beforeEach, expect, it, vi } from 'vitest'

vi.mock('./snapshot.json', () => ({ default: { savedAt: 'build', events: [] } }))

beforeEach(() => vi.resetModules())
afterEach(() => vi.unstubAllGlobals())

async function savedAt(answer: () => Promise<Response>) {
  const fetched = vi.fn(answer)
  vi.stubGlobal('fetch', fetched)
  const { loadSnapshot } = await import('./load')
  await loadSnapshot()
  const snapshot = await loadSnapshot()
  expect(fetched).toHaveBeenCalledTimes(1)
  return snapshot.savedAt
}

it('prefers the newest saved events and loads them once', async () => {
  expect(await savedAt(async () => Response.json({ savedAt: 'today', events: [{}] }))).toBe('today')
})

it('shows the events of the build when no newer ones can be reached', async () => {
  expect(await savedAt(() => Promise.reject(new Error('offline')))).toBe('build')
  vi.resetModules()
  expect(await savedAt(async () => new Response(null, { status: 404 }))).toBe('build')
  vi.resetModules()
  expect(await savedAt(async () => Response.json({ savedAt: 'today', events: [] }))).toBe('build')
})
