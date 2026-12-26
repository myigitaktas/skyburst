import type { AlertType, SkyEvent, Watch } from '../api'

/** Invented events for the guide. They never leave this page. */

export const EXAMPLE_NOW = Date.parse('2026-03-14T12:30:00Z')

const base: SkyEvent = {
  id: '',
  mission: '',
  externalId: '',
  name: null,
  instrument: null,
  messenger: 'ELECTROMAGNETIC',
  status: 'ACTIVE',
  test: false,
  simulated: true,
  classification: null,
  triggerTime: '2026-03-14T12:00:00Z',
  lastAlertTime: '2026-03-14T12:00:00Z',
  ra: null,
  dec: null,
  errorRadius: null,
  containment: null,
  falseAlarmRate: null,
  revisionCount: 1,
}

const burst: SkyEvent = {
  ...base,
  id: 'example-burst',
  mission: 'Fermi',
  externalId: 'bn260314498',
  name: 'GRB 260314A',
  instrument: 'GBM',
  triggerTime: '2026-03-14T11:57:00Z',
  ra: 130,
  dec: 38,
  errorRadius: 12,
  containment: 0.9,
}

const neutrino: SkyEvent = {
  ...base,
  id: 'example-neutrino',
  mission: 'IceCube',
  externalId: 'IC260314A',
  messenger: 'NEUTRINO',
  triggerTime: '2026-03-14T09:10:00Z',
  ra: 305,
  dec: 30,
  errorRadius: 1.2,
  containment: 0.9,
}

const withdrawn: SkyEvent = {
  ...base,
  id: 'example-withdrawn',
  mission: 'Einstein Probe',
  externalId: 'EP260313a',
  status: 'RETRACTED',
  triggerTime: '2026-03-13T20:00:00Z',
  ra: 215,
  dec: -42,
  errorRadius: 6,
  containment: 0.9,
}

export const merger: SkyEvent = {
  ...base,
  id: 'example-merger',
  mission: 'LIGO/Virgo/KAGRA',
  externalId: 'S260314ab',
  messenger: 'GRAVITATIONAL_WAVE',
  instrument: 'H1, L1',
  classification: 'BNS',
  triggerTime: '2026-03-14T11:56:58Z',
  falseAlarmRate: 3e-10,
}

const testNotice: SkyEvent = {
  ...base,
  id: 'example-test',
  mission: 'Super-Kamiokande',
  externalId: 'Test alert',
  messenger: 'NEUTRINO',
  test: true,
  triggerTime: '2026-03-14T03:00:00Z',
}

export const exampleEvents = [burst, merger, neutrino, testNotice, withdrawn]

export const exampleWatch: Watch = {
  id: 'example-watch',
  name: 'Near Orion',
  mission: null,
  messenger: null,
  ra: 85,
  dec: 5,
  radius: 15,
}

export interface Stage {
  alertType: AlertType
  after: string
  explanation: string
  event: SkyEvent
}

/** One burst, as it looks after each of its notices. */
export const stages: Stage[] = [
  {
    alertType: 'INITIAL',
    after: '5 seconds',
    explanation:
      'The satellite noticed a flash, and nothing else is known yet. The event appears in the list, but not on the map.',
    event: { ...burst, name: null, ra: null, dec: null, errorRadius: null, containment: null },
  },
  {
    alertType: 'UPDATE',
    after: '30 seconds',
    explanation:
      'A computer on board worked out a rough direction. The shaded area is large, and the source is probably somewhere inside it.',
    event: { ...burst, name: null, ra: 122, dec: 30, errorRadius: 20, revisionCount: 2 },
  },
  {
    alertType: 'UPDATE',
    after: '10 minutes',
    explanation:
      'With more data the position moved a little and the area became much smaller. Now a telescope can search it. The burst also has its official name.',
    event: { ...burst, errorRadius: 5, revisionCount: 3 },
  },
]
