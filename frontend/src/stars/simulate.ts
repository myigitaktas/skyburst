import { EARTH_DISTANCE_IN_SUN_RADII, habitableSunlight, orbitalPeriod, sunlight } from './physics'
import { FIELDS, PLANET_TYPES, escapeSpeed, planetRadius, type Planet } from './planet'
import { starLife, type Collapse, type PhaseKind, type StarLife, type StarState } from './starLife'

export type Fate = 'survives' | 'burned' | 'swallowed' | 'destroyed' | 'thrown-out'

export type Surface = 'land' | 'oceans' | 'frozen' | 'steam' | 'dry' | 'molten' | 'gas' | 'core'

export interface Orbit {
  /** Average distance in astronomical units. */
  distance: number
  /** 0 is a circle. */
  eccentricity: number
}

export interface PlanetState {
  /** The end the planet has met by now. Null as long as it is still there. */
  gone: 'swallowed' | 'destroyed' | 'thrown-out' | null
  orbit: Orbit
  /** How far it has moved, counted in orbits at its original pace per whole timeline. Wider orbits are slower. */
  turned: number
  /** Starlight compared with the Earth today. */
  sunlight: number
  /** In kelvin. For gas planets at the cloud tops. */
  temperature: number
  surface: Surface
  hasAir: boolean
  /** How hard the star pulls at the air: at 1 it is lost. */
  airStress: number
}

export interface PlanetStory {
  planet: Planet
  fate: Fate
  /** Years with liquid water on the surface. */
  wetYears: number
  states: PlanetState[]
}

export interface Moment {
  /** Position on the timeline, from 0 to 1. */
  progress: number
  age: number
  text: string
  /** Null for the star itself. */
  planet: string | null
}

export interface Simulation {
  life: StarLife
  /** The star at evenly spaced positions of the timeline. Every planet has one state for each of them. */
  stars: StarState[]
  planets: PlanetStory[]
  moments: Moment[]
  /** Where the remnant phase starts on the timeline. */
  end: number
}

const STEPS = 1200
const MELTING_ROCK = 1400
const FREEZING = 273

/** An atmosphere is lost when starlight exceeds a limit that grows with the fourth power of the escape speed.
 * The factor is chosen so that Mars loses its air and Venus keeps it. */
const airLimit = (planet: Planet) => 0.25 * (escapeSpeed(planet) / 5.03) ** 4 * FIELDS[planet.field].protection

/** Small stars give off a larger part of their light as harmful X-rays and ultraviolet (Zahnle and Catling 2017). */
const harshness = (star: StarState) =>
  (star.phase === 'stable' || star.phase === 'fading' ? Math.max(1, star.luminosity ** -0.6) : 1)

/** Tides pull a planet into a giant from beyond its surface, heavy ones from further away.
 * The factor lets planets escape the Sun from 1.15 times the Earth's distance, as calculated by Schröder and Smith (2008). */
const reachOfGiant = (star: StarState, planet: Planet) => (isSwollen(star.phase) ? Math.max(1, 1.6 * planet.mass ** 0.125) : 1)

const isSwollen = (phase: PhaseKind) =>
  phase === 'giant' || phase === 'helium' || phase === 'last-giant' || phase === 'supergiant'

const isRemnant = (phase: PhaseKind) => phase === 'white-dwarf' || phase === 'neutron-star' || phase === 'black-hole'

/** Energy of the explosion that hits a planet, divided by the energy that holds the planet together. */
export function blastStrength(planet: Planet, distance: number): number {
  const radiusCm = planetRadius(planet) * 6.371e8
  const massGram = planet.mass * 5.972e27
  const received = 1e51 * (radiusCm / (2 * distance * 1.495979e13)) ** 2
  return received / ((0.6 * 6.674e-8 * massGram ** 2) / radiusCm)
}

/** The orbit after the star has suddenly lost mass. Null if the planet escapes, which happens when half of the mass is lost. */
export function orbitAfterExplosion(distance: number, massBefore: number, massAfter: number): Orbit | null {
  if (massAfter <= massBefore / 2) return null
  return {
    distance: (distance * massAfter) / (2 * massAfter - massBefore),
    eccentricity: (massBefore - massAfter) / massAfter,
  }
}

export function simulate(starMass: number, planets: Planet[], collapse: Collapse = 'explosion'): Simulation {
  const life = starLife(starMass, collapse)
  const total = life.phases.reduce((sum, phase) => sum + phase.share, 0)
  const stars: StarState[] = []
  const moments: Moment[] = []

  let begin = 0
  let end = 1
  for (const phase of life.phases) {
    const width = phase.share / total
    const from = Math.round(begin * STEPS)
    if (isRemnant(phase.kind)) end = from / STEPS
    moments.push({ progress: from / STEPS, age: phase.start, text: phaseStory(phase.kind, life), planet: null })
    const to = Math.round((begin + width) * STEPS)
    for (let step = from; step < to; step++) stars.push(phase.at((step - from) / (to - from - 1)))
    begin += width
  }

  const stories = planets.map((planet) => {
    const { story, happened } = follow(planet, stars, starMass, life)
    moments.push(...happened)
    return story
  })
  // Sorting is stable, so the star's own moments come before what they cause.
  moments.sort((a, b) => a.progress - b.progress)
  return { life, stars, planets: stories, moments, end }
}

function phaseStory(kind: PhaseKind, life: StarLife): string {
  switch (kind) {
    case 'stable':
      return 'The star is born and starts to burn hydrogen'
    case 'giant':
      return 'Hydrogen runs out in the core, and the star swells into a red giant'
    case 'helium':
      return 'Helium starts to burn, and the star shrinks for a while'
    case 'last-giant':
      return 'The star swells for the last time and sheds its outer layers'
    case 'supergiant':
      return 'Hydrogen runs out in the core, and the star swells into a supergiant'
    case 'fading':
      return 'Hydrogen runs low. The star is too small to swell and only gets hotter'
    case 'white-dwarf':
      return 'The fire goes out. A white dwarf, about as large as the Earth, is left to cool'
    case 'neutron-star':
      return 'The core collapses, and the star explodes. A neutron star is left'
    case 'black-hole':
      return life.explodes
        ? 'The core collapses into a black hole, and the outer layers explode'
        : 'The star collapses into a black hole, almost without an explosion'
  }
}

function follow(
  planet: Planet,
  stars: StarState[],
  starMass: number,
  life: StarLife,
): { story: PlanetStory; happened: Moment[] } {
  const states: PlanetState[] = []
  const happened: Moment[] = []
  const type = PLANET_TYPES[planet.type]
  const limit = airLimit(planet)

  let gone: PlanetState['gone'] = null
  let afterExplosion: Orbit | null = null
  let hasAir = true
  let hasWater = planet.type === 'ocean' || planet.type === 'ice'
  let burned = false
  let wetYears = 0
  let turned = 0
  let pace = 0
  let before: PlanetState | undefined

  stars.forEach((star, index) => {
    const tell = (text: string) => happened.push({ progress: index / stars.length, age: star.age, text, planet: planet.name })
    turned += pace / stars.length
    if (gone !== null && before) {
      states.push(gone === 'thrown-out' ? { ...before, turned, sunlight: 0, temperature: type.innerHeat, airStress: 0 } : before)
      return
    }

    // As long as mass is lost slowly, orbits widen in step with it.
    let orbit: Orbit = afterExplosion ?? { distance: (planet.distance * starMass) / star.mass, eccentricity: 0 }

    const justCollapsed = isRemnant(star.phase) && !isRemnant(stars[index - 1]?.phase ?? 'stable')
    if (justCollapsed && star.phase !== 'white-dwarf') {
      const distance = (planet.distance * starMass) / life.finalMass
      orbit = { distance, eccentricity: 0 }
      const blast = life.explodes ? blastStrength(planet, distance) : 0
      if (blast >= 1) {
        gone = 'destroyed'
        tell('Destroyed by the explosion')
      } else {
        // Air holds on far more weakly than rock. The deep envelope of a gas planet is a large part of the planet itself.
        if (blast > 1e-6 && planet.type !== 'gas' && hasAir) {
          hasAir = false
          tell('The explosion blows its air away')
        }
        afterExplosion = orbitAfterExplosion(distance, life.finalMass, star.mass)
        if (afterExplosion) orbit = afterExplosion
        else {
          gone = 'thrown-out'
          tell('Thrown into space, because the star has lost too much mass to hold it')
        }
      }
    } else if (orbit.distance * EARTH_DISTANCE_IN_SUN_RADII <= star.radius * reachOfGiant(star, planet)) {
      gone = 'swallowed'
      tell(index === 0 ? 'Inside the star from the beginning' : 'Swallowed by the star')
    }

    // A planet that is thrown out keeps the speed it had.
    if (!gone) pace = orbitalPeriod(starMass, planet.distance) / orbitalPeriod(star.mass, orbit.distance)

    const light = gone === 'thrown-out' ? 0 : sunlight(star.luminosity, orbit.distance)
    const airStress = (light * harshness(star)) / limit
    if (hasAir && !gone && airStress >= 1) {
      hasAir = false
      if (planet.type === 'gas') tell('Its gas boils away, and only the core is left')
      else tell(index === 0 ? 'Too weak to hold on to its air' : 'Its air is stripped away')
    }

    const { most, least } = habitableSunlight(star.temperature ?? 0)
    const runaway = hasAir && light > most
    const balanced = (278.6 ** 4 * light * (1 - type.reflects) + type.innerHeat ** 4) ** 0.25
    const temperature = balanced + greenhouse(planet, light, balanced, { most, least }, hasAir, hasWater)

    let surface: Surface
    if (planet.type === 'gas') surface = hasAir ? 'gas' : 'core'
    else if (temperature > MELTING_ROCK && !(runaway && hasWater)) surface = 'molten'
    else if (hasWater && temperature < FREEZING) surface = 'frozen'
    else if (hasWater && hasAir && !runaway) surface = 'oceans'
    else if (hasWater && runaway) surface = 'steam'
    else surface = hasWater || planet.type !== 'rocky' ? 'dry' : 'land'

    if (!gone) {
      if (before && surface !== before.surface) {
        const change = surfaceChange(before.surface, surface)
        if (change) tell(change)
      }
      if (surface === 'oceans' && before?.surface === 'oceans') wetYears += star.age - (stars[index - 1]?.age ?? 0)
      // Without air above it, water escapes for good.
      if (hasWater && !hasAir && temperature >= FREEZING) hasWater = false
      if (surface === 'molten' || surface === 'core') burned = true
    }

    before = { gone, orbit, turned, sunlight: light, temperature, surface, hasAir, airStress }
    states.push(before)
  })

  return { story: { planet, fate: gone ?? (burned ? 'burned' : 'survives'), wetYears, states }, happened }
}

/** Degrees that the air adds. */
function greenhouse(
  planet: Planet,
  light: number,
  balanced: number,
  { most, least }: { most: number; least: number },
  hasAir: boolean,
  hasWater: boolean,
): number {
  if (!hasAir || planet.type === 'gas') return 0
  // Steam keeps the heat in until the rock melts. Dry air as thick as that of Venus adds about 440 degrees.
  if (light > most) return hasWater ? 1250 : 440
  // Within the habitable zone, volcanoes and rain are thought to adjust the carbon dioxide until water is liquid.
  if (light >= least) {
    const earth = (1 - least) / (most - least)
    const position = (light - least) / (most - least)
    return Math.max(0, 275 + (13 * position) / earth - balanced)
  }
  return planet.type === 'ice' || light < 0.01 ? 0 : 33 * Math.min(1, light / least)
}

function surfaceChange(before: Surface, after: Surface): string | null {
  if (after === 'oceans') return before === 'frozen' ? 'Its ice melts into oceans' : null
  if (after === 'frozen') return 'Its oceans freeze'
  if (after === 'steam') return 'Its water boils into a layer of steam'
  if (after === 'dry' && before !== 'molten') return 'Its water is gone, and bare rock is left'
  if (after === 'molten') return 'Its surface melts into lava'
  return null
}
