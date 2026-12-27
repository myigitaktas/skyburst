import type { FamousEvent } from '../famousEvent'
import { blazarNeutrino } from './blazarNeutrino'
import { brightestBurst } from './brightestBurst'
import { galacticRadioBurst } from './galacticRadioBurst'
import { nearbySupernova } from './nearbySupernova'
import { neutronStarMerger } from './neutronStarMerger'

/** Newest first. */
export const famousEvents: FamousEvent[] = [
  brightestBurst,
  galacticRadioBurst,
  blazarNeutrino,
  neutronStarMerger,
  nearbySupernova,
]
