import type { ComponentType } from 'react'
import { BurstLengths } from './BurstLengths'
import { Chirp } from './Chirp'
import { Dispersion } from './Dispersion'
import { LightInIce } from './LightInIce'
import { NeutrinosBeforeLight } from './NeutrinosBeforeLight'
import { NoticeRoute } from './NoticeRoute'
import { ScanningTheSky } from './ScanningTheSky'

/** The drawing that belongs to each article, by the article's slug. */
export const figures: Record<string, ComponentType> = {
  'gamma-ray-bursts': BurstLengths,
  'high-energy-neutrinos': LightInIce,
  'supernova-neutrinos': NeutrinosBeforeLight,
  'gravitational-waves': Chirp,
  'fast-radio-bursts': Dispersion,
  'x-ray-transients': ScanningTheSky,
  'from-detector-to-map': NoticeRoute,
}
