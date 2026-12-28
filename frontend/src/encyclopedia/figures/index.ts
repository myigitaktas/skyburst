import type { ComponentType } from 'react'
import { AroundABlackHole } from './AroundABlackHole'
import { BurstLengths } from './BurstLengths'
import { Chirp } from './Chirp'
import { Dispersion } from './Dispersion'
import { LifeSpans } from './LifeSpans'
import { LightInIce } from './LightInIce'
import { NeutrinosBeforeLight } from './NeutrinosBeforeLight'
import { NoticeRoute } from './NoticeRoute'
import { PulsarBeam } from './PulsarBeam'
import { ScanningTheSky } from './ScanningTheSky'
import { StarLives } from './StarLives'

/** The drawing that belongs to each article, by the article's slug. */
export const figures: Record<string, ComponentType> = {
  'gamma-ray-bursts': BurstLengths,
  'high-energy-neutrinos': LightInIce,
  'supernova-neutrinos': NeutrinosBeforeLight,
  'gravitational-waves': Chirp,
  'fast-radio-bursts': Dispersion,
  'x-ray-transients': ScanningTheSky,
  stars: StarLives,
  'red-dwarfs': LifeSpans,
  'neutron-stars': PulsarBeam,
  'black-holes': AroundABlackHole,
  'from-detector-to-map': NoticeRoute,
}
