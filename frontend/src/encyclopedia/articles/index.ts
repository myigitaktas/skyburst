import type { SkyEvent } from '../../api'
import type { Article } from '../article'
import { fastRadioBursts } from './fastRadioBursts'
import { fromDetectorToMap } from './fromDetectorToMap'
import { gammaRayBursts } from './gammaRayBursts'
import { gravitationalWaves } from './gravitationalWaves'
import { highEnergyNeutrinos } from './highEnergyNeutrinos'
import { supernovaNeutrinos } from './supernovaNeutrinos'
import { xrayTransients } from './xrayTransients'

export const eventArticles: Article[] = [
  gammaRayBursts,
  gravitationalWaves,
  highEnergyNeutrinos,
  supernovaNeutrinos,
  fastRadioBursts,
  xrayTransients,
]

export const articles: Article[] = [...eventArticles, fromDetectorToMap]

/** What each observatory mostly reports. Observatories that are not listed report gamma-ray bursts. */
const BY_MISSION: Record<string, Article> = {
  CHIME: fastRadioBursts,
  'DSA-110': fastRadioBursts,
  MAXI: xrayTransients,
  'Einstein Probe': xrayTransients,
  'Super-Kamiokande': supernovaNeutrinos,
  SNEWS: supernovaNeutrinos,
}

export function articleAbout(event: Pick<SkyEvent, 'mission' | 'messenger'>): Article {
  if (event.messenger === 'GRAVITATIONAL_WAVE') return gravitationalWaves
  return (
    BY_MISSION[event.mission] ?? (event.messenger === 'NEUTRINO' ? highEnergyNeutrinos : gammaRayBursts)
  )
}
