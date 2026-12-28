export type PlanetType = 'rocky' | 'ocean' | 'gas' | 'ice'
export type MagneticField = 'none' | 'earth' | 'strong'

export interface Planet {
  id: number
  name: string
  type: PlanetType
  /** In Earth masses. */
  mass: number
  /** Distance from the star at its birth, in astronomical units. */
  distance: number
  field: MagneticField
}

export const MAX_PLANETS = 5
export const MIN_DISTANCE = 0.01
export const MAX_DISTANCE = 100

export const PLANET_TYPES: Record<
  PlanetType,
  { label: string; like: string; mass: [min: number, max: number]; reflects: number; innerHeat: number; color: string }
> = {
  // innerHeat is the temperature in kelvin that the planet keeps without any star.
  rocky: { label: 'Rocky', like: 'Bare land with air, like Venus or Mars', mass: [0.01, 10], reflects: 0.3, innerHeat: 35, color: '#d08a5b' },
  ocean: { label: 'Ocean', like: 'Rock with seas and air, like the Earth', mass: [0.01, 10], reflects: 0.3, innerHeat: 35, color: '#4c9bea' },
  gas: { label: 'Gas', like: 'Mostly hydrogen, like Jupiter or Neptune', mass: [10, 4000], reflects: 0.34, innerHeat: 99, color: '#d9b98a' },
  ice: { label: 'Ice', like: 'Frozen water around rock, like Pluto', mass: [0.01, 10], reflects: 0.6, innerHeat: 35, color: '#c8e6f2' },
}

export const FIELDS: Record<MagneticField, { label: string; protection: number }> = {
  none: { label: 'None', protection: 1 },
  earth: { label: 'Like the Earth', protection: 1.5 },
  strong: { label: 'Strong', protection: 2 },
}

/** In Earth radii. Icy planets are larger than rocky ones of the same mass, and gas giants hardly grow beyond Jupiter. */
export function planetRadius({ type, mass }: Pick<Planet, 'type' | 'mass'>): number {
  switch (type) {
    case 'rocky':
    case 'ocean':
      return mass ** 0.28
    case 'ice':
      return 1.3 * mass ** 0.28
    case 'gas':
      return Math.min(11.2, 0.8 * mass ** 0.55)
  }
}

/** Compared with the Earth. */
export const gravity = (planet: Planet): number => planet.mass / planetRadius(planet) ** 2

/** In kilometres per second. */
export const escapeSpeed = (planet: Planet): number => 11.19 * Math.sqrt(planet.mass / planetRadius(planet))

/** Fits a mass into what is possible for a type of planet. */
export function withType(planet: Planet, type: PlanetType): Planet {
  const [min, max] = PLANET_TYPES[type].mass
  return { ...planet, type, mass: Math.min(max, Math.max(min, planet.mass)) }
}
