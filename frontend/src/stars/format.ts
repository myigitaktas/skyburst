import type { Fate, PlanetState, Surface } from './simulate'
import type { PhaseKind } from './starLife'

/** Three digits are more than the calculation deserves, so nothing shows more. */
export const number = (value: number): string => value.toLocaleString('en', { maximumSignificantDigits: 3 })

const LARGE: [size: number, name: string][] = [
  [1e12, 'trillion'],
  [1e9, 'billion'],
  [1e6, 'million'],
]

export function years(value: number): string {
  const large = LARGE.find(([size]) => value >= size)
  if (large) return `${number(value / large[0])} ${large[1]} years`
  return value === 1 ? '1 year' : `${number(value)} years`
}

export const celsius = (kelvin: number): string => `${number(Math.round(kelvin - 273.15)).replace('-', '−')} °C`

export function duration(seconds: number): string {
  if (seconds < 0.001) return `${number(seconds * 1e6)} microseconds`
  if (seconds < 1) return `${number(seconds * 1000)} milliseconds`
  if (seconds < 120) return `${number(seconds)} seconds`
  if (seconds < 7200) return `${number(seconds / 60)} minutes`
  if (seconds < 172_800) return `${number(seconds / 3600)} hours`
  return `${number(seconds / 86_400)} days`
}

/** What a year of difference between two clocks looks like. */
export function clockDifference(secondsLost: number): string {
  if (Math.abs(secondsLost) < 0.001) return 'Same as on Earth'
  return `${duration(Math.abs(secondsLost))} ${secondsLost > 0 ? 'slower' : 'faster'} per year`
}

export const PHASES: Record<PhaseKind, string> = {
  stable: 'Stable star',
  giant: 'Red giant',
  helium: 'Helium-burning star',
  'last-giant': 'Red giant again',
  supergiant: 'Supergiant',
  fading: 'Ageing dwarf star',
  'white-dwarf': 'White dwarf',
  'neutron-star': 'Neutron star',
  'black-hole': 'Black hole',
}

export const FATES: Record<Fate, string> = {
  survives: 'Survives',
  burned: 'Burned, but still there',
  swallowed: 'Swallowed by the star',
  destroyed: 'Destroyed by the explosion',
  'thrown-out': 'Thrown into space',
}

export const SURFACES: Record<Surface, string> = {
  land: 'Dry land',
  oceans: 'Liquid oceans',
  frozen: 'Frozen over',
  steam: 'Oceans turned to steam',
  dry: 'Bare rock, water lost',
  molten: 'Molten rock',
  gas: 'Clouds, no solid ground',
  core: 'Bare core, gas lost',
}

export function airReport({ hasAir, airStress }: PlanetState): string {
  if (!hasAir) return 'Lost'
  if (airStress < 0.1) return 'Safe'
  return airStress < 0.5 ? 'Slowly leaking' : 'Close to being lost'
}
