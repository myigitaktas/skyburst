import type { SkyEvent } from '../api'
import type { Source } from '../citations/citations'

/** What was known at one moment. Texts may contain citations. */
export interface Step {
  when: string
  title: string
  text: string
  /** Every report on the map at this moment. */
  events: SkyEvent[]
}

export interface FamousEvent {
  slug: string
  title: string
  date: string
  teaser: string
  /** Why it is still talked about. */
  meaning: string
  steps: Step[]
  /** The encyclopedia article about this kind of event. */
  article: string
  /** Centre and width in map units of the closer view. */
  closeUp: { around: [ra: number, dec: number]; width: number }
  sources: Record<string, Source>
}

type Report = Pick<SkyEvent, 'mission' | 'externalId' | 'messenger' | 'triggerTime'> & Partial<SkyEvent>

/** Fills in what the map needs but the published reports do not contain. */
export function report(known: Report): SkyEvent {
  return {
    id: `${known.mission} ${known.externalId}`,
    name: null,
    instrument: null,
    status: 'ACTIVE',
    test: false,
    simulated: false,
    classification: null,
    lastAlertTime: known.triggerTime,
    ra: null,
    dec: null,
    errorRadius: null,
    containment: null,
    falseAlarmRate: null,
    revisionCount: 1,
    ...known,
  }
}
