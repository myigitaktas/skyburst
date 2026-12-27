import { expect, it } from 'vitest'
import type { EventPage, SkyEvent } from '../api'
import { answer } from './answer'
import type { Snapshot } from './snapshot'
import saved from './snapshot.json'

const event = (number: number): SkyEvent => ({
  id: `e${number}`,
  mission: 'Fermi',
  externalId: String(number),
  name: null,
  instrument: 'GBM',
  messenger: number === 0 ? 'NEUTRINO' : 'ELECTROMAGNETIC',
  status: 'ACTIVE',
  test: false,
  simulated: false,
  classification: null,
  triggerTime: '2026-03-01T10:00:00Z',
  lastAlertTime: '2026-03-01T10:00:00Z',
  ra: null,
  dec: null,
  errorRadius: null,
  containment: null,
  falseAlarmRate: null,
  revisionCount: 1,
})

const snapshot: Snapshot = {
  savedAt: '2026-03-02T00:00:00Z',
  events: Array.from({ length: 60 }, (_, number) => ({ event: event(number), revisions: [], related: [] })),
  notices: { 7: { id: 'original' } },
  news: [],
}

const page = async (path: string) => (await (await answer(snapshot, path)).json()) as EventPage

it('serves the events in pages', async () => {
  const first = await page('/api/events?includeTests=false')
  const second = await page(`/api/events?includeTests=false&after=${first.next}`)

  expect(first.events).toHaveLength(50)
  expect(second.events).toHaveLength(10)
  expect(second.next).toBeNull()
})

it('filters by signal', async () => {
  expect((await page('/api/events?messenger=NEUTRINO')).events.map(({ id }) => id)).toEqual(['e0'])
})

it('serves details and original notices', async () => {
  const get = (path: string) => answer(snapshot, path)
  expect(await (await get('/api/events/e3')).json()).toMatchObject({ event: { id: 'e3' } })
  expect(await (await get('/api/events/e3/revisions/7/raw')).json()).toEqual({ id: 'original' })
  expect((await get('/api/events/unknown')).status).toBe(404)
})

it('contains real events only', () => {
  const events = (saved as unknown as Snapshot).events.map((detail) => detail.event)
  expect(events.filter(({ simulated, test }) => simulated || test)).toEqual([])
})
