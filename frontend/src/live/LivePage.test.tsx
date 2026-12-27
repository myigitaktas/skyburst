import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router'
import { App } from '../App'
import type { SkyEvent } from '../api'

const burst: SkyEvent = {
  id: 'e1',
  mission: 'Fermi',
  externalId: 'bn260301',
  name: 'GRB 260301A',
  instrument: 'GBM',
  messenger: 'ELECTROMAGNETIC',
  status: 'RETRACTED',
  test: false,
  simulated: true,
  classification: null,
  triggerTime: '2026-03-01T10:00:00Z',
  lastAlertTime: '2026-03-01T10:01:00Z',
  ra: 100,
  dec: 10,
  errorRadius: 4,
  containment: 0.9,
  falseAlarmRate: null,
  revisionCount: 1,
}

const responses: Record<string, unknown> = {
  '/api/events?includeTests=false': { events: [burst], next: null },
  '/api/events/e1': { event: burst, revisions: [], related: [] },
  '/api/source': { mode: 'REPLAY', lastContact: null },
  '/api/watches': [],
  '/api/notifications': [],
}

class IdleEventSource {
  addEventListener() {}
  close() {}
}

beforeEach(() => {
  vi.stubGlobal('EventSource', IdleEventSource)
  vi.stubGlobal('fetch', (path: string) =>
    Promise.resolve(path in responses ? Response.json(responses[path]) : new Response(null, { status: 404 })),
  )
})

const openApp = () =>
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('opens the details of an event chosen on the map', async () => {
  openApp()

  fireEvent.click(await screen.findByRole('button', { name: 'Fermi GRB 260301A' }))

  expect(await screen.findByText('RA 100.00°, Dec +10.00°')).toBeTruthy()
  expect(screen.getByText('4.0° radius (90% confidence)')).toBeTruthy()
})

it('says which events are simulated or retracted', async () => {
  openApp()

  expect(await screen.findByText('Simulated')).toBeTruthy()
  expect(screen.getByText('Retracted')).toBeTruthy()
  expect(screen.getByText(/not real observations/)).toBeTruthy()
})
