import { blend, interpolate, starTemperature } from './physics'

/** Simplified life of a single star like the Sun in composition. Ages are in years, everything else in units of the Sun. */

export const MIN_STAR_MASS = 0.1
export const MAX_STAR_MASS = 60

export type Remnant = 'white-dwarf' | 'neutron-star' | 'black-hole'
export type PhaseKind = 'stable' | 'giant' | 'helium' | 'last-giant' | 'supergiant' | 'fading' | Remnant

/** How a star of more than about 25 Suns ends. Which stars do which is still an open question. */
export type Collapse = 'explosion' | 'quiet'

export interface StarState {
  age: number
  phase: PhaseKind
  mass: number
  luminosity: number
  radius: number
  /** In kelvin. A black hole has none. */
  temperature: number | null
}

export interface Phase {
  kind: PhaseKind
  start: number
  end: number
  /** Part of the timeline that this phase takes up. Short but eventful phases get more than their share. */
  share: number
  /** The star after a part of the phase, from 0 to 1. */
  at: (progress: number) => StarState
}

export interface StarLife {
  phases: Phase[]
  remnant: Remnant
  remnantMass: number
  /** Mass directly before the end. */
  finalMass: number
  explodes: boolean
}

const NEUTRON_STAR_FROM = 8
export const BLACK_HOLE_FROM = 25
/** Lighter stars mix completely and never swell. */
const GIANT_FROM = 0.25
/** Heavier stars start burning helium before they have climbed the whole giant branch. */
const LONG_GIANT_BRANCH_UNTIL = 2.2
/** The heaviest stars blow their outer layers away and do not stay large. */
const STRIPPED_FROM = 35
const LARGEST_RADIUS = 1500
const REMNANT_YEARS = 1e10

const byMass = (points: [mass: number, value: number][], mass: number) =>
  interpolate(
    points.map(([m, value]) => [Math.log(m), value] as const),
    Math.log(mass),
  )

/** Luminosity and radius of a newborn star (Tout et al. 1996). */
export function newborn(m: number): { luminosity: number; radius: number } {
  return {
    luminosity:
      (0.3970417 * m ** 5.5 + 8.527626 * m ** 11) /
      (0.00025546 + m ** 3 + 5.432889 * m ** 5 + 5.563579 * m ** 7 + 0.7886606 * m ** 8 + 0.00586685 * m ** 9.5),
    radius:
      (1.715359 * m ** 2.5 + 6.597788 * m ** 6.5 + 10.08855 * m ** 11 + 1.012495 * m ** 19 + 0.07490166 * m ** 19.5) /
      (0.01077422 + 3.082234 * m ** 2 + 17.84778 * m ** 8.5 + m ** 18.5 + 0.00022582 * m ** 19.5),
  }
}

/** Years of steady hydrogen burning (Hurley et al. 2000, equation 4). */
export function stableYears(m: number): number {
  const untilGiant = (1593.89 + 2706.708 * m ** 4 + 146.6143 * m ** 5.5 + m ** 7) / (0.0414196 * m ** 2 + 0.3426349 * m ** 7)
  return untilGiant * 1e6 * byMass([[1.2, 0.95], [2, 0.99]], m)
}

/** Radius of a giant with a deep convective envelope (Hurley et al. 2000, equations 48 and 74). */
const giantRadius = (mass: number, luminosity: number) =>
  Math.min(LARGEST_RADIUS, 1.1 * mass ** -0.3 * (luminosity ** 0.4 + 0.383 * luminosity ** 0.76))

/** Mass of the white dwarf (Cummings et al. 2018). Below 0.83 Suns there is no measurement, so the curve only connects the ends. */
export function whiteDwarfMass(m: number): number {
  if (m < 0.83) return interpolate([[0.1, 0.098], [0.25, 0.245], [0.83, 0.5554]], m)
  if (m < 2.85) return 0.08 * m + 0.489
  if (m < 3.6) return 0.187 * m + 0.184
  return 0.107 * m + 0.471
}

/** Rounded from published models with strong winds. The true values differ from model to model. */
const massBeforeCollapse = (m: number) =>
  interpolate([[8, 7.8], [12, 10.9], [15, 12.8], [20, 15.5], [25, 16], [40, 15], [60, 11]], m)

export function starLife(mass: number, collapse: Collapse = 'explosion'): StarLife {
  return mass < NEUTRON_STAR_FROM ? quietLife(mass) : violentLife(mass, collapse)
}

function stable(mass: number, massAtEnd: number): Phase {
  const { luminosity, radius } = newborn(mass)
  const brighter = byMass([[0.25, 2], [1, 2.87], [2, 2.1], [20, 2.1], [60, 1.5]], mass)
  const larger = byMass([[0.25, 1.2], [1, 1.8], [2, 2.2], [20, 2.3], [60, 2.5]], mass)
  const end = stableYears(mass)
  return {
    kind: 'stable',
    start: 0,
    end,
    share: 0.34,
    at: (progress) =>
      state('stable', progress * end, {
        mass: mass + (massAtEnd - mass) * progress,
        luminosity: luminosity * brighter ** (progress ** 1.2),
        radius: radius * larger ** (progress ** 1.5),
      }),
  }
}

function state(
  phase: PhaseKind,
  age: number,
  { mass, luminosity, radius }: { mass: number; luminosity: number; radius: number },
): StarState {
  return {
    age,
    phase,
    mass,
    luminosity,
    radius,
    temperature: luminosity > 0 ? starTemperature(luminosity, radius) : null,
  }
}

function quietLife(mass: number): StarLife {
  const remnantMass = whiteDwarfMass(mass)
  const first = stable(mass, mass)
  const old = first.at(1)
  /** Everything after hydrogen burning takes about an eighth as long as hydrogen burning itself. */
  const giantYears = 0.13 * first.end
  const ageAt = (part: number) => first.end + part * giantYears
  const lose = (part: number) => mass - (mass - remnantMass) * part

  const later: Phase[] = []
  if (mass < GIANT_FROM) {
    later.push({
      kind: 'fading',
      start: ageAt(0),
      end: ageAt(1),
      share: 0.42,
      at: (progress) =>
        state('fading', ageAt(progress), {
          mass: lose(progress),
          luminosity: old.luminosity * 3 ** progress,
          radius: old.radius * 0.8 ** progress,
        }),
    })
  } else {
    const burnsHelium = remnantMass > 0.47
    const longBranch = mass < LONG_GIANT_BRANCH_UNTIL
    const branchEnds = !burnsHelium ? 1 : longBranch ? 0.905 : 0.15
    const tip = !longBranch ? 1200 * (mass / 5) ** 4 : 2500 * Math.min(1, remnantMass / 0.47) ** 7
    const lostOnBranch = burnsHelium ? interpolate([[1, 0.77], [LONG_GIANT_BRANCH_UNTIL, 0]], mass) : 1
    // A giant brightens faster and faster, because its core grows and thereby burns more.
    const rest = Math.max(tip / old.luminosity, 1.01) ** (-1 / 1.2)
    later.push({
      kind: 'giant',
      start: ageAt(0),
      end: ageAt(branchEnds),
      share: burnsHelium ? 0.22 : 0.42,
      at: (progress) => {
        const part = 1 - (1 - progress) ** 3
        const luminosity = old.luminosity * (1 - part + rest * part) ** -1.2
        const share = Math.log(luminosity / old.luminosity) / Math.log(1 / rest ** 1.2)
        const nowMass = lose(lostOnBranch * share ** 4)
        return state('giant', ageAt(branchEnds * part), {
          mass: nowMass,
          luminosity,
          radius: Math.max(blend(old.radius, giantRadius(nowMass, luminosity), Math.min(1, share * 8)), 0.01),
        })
      },
    })
    if (burnsHelium) {
      const calm = longBranch ? 50 : 0.7 * tip
      const smaller = longBranch ? 1 : 0.4
      const brightest = Math.max(2090, 59_250 * (remnantMass - 0.52), 1.5 * calm)
      const calmMass = lose(lostOnBranch)
      later.push(
        {
          kind: 'helium',
          start: ageAt(branchEnds),
          end: ageAt(0.98),
          share: 0.08,
          at: (progress) => {
            const luminosity = calm * 1.5 ** progress
            return state('helium', ageAt(branchEnds + (0.98 - branchEnds) * progress), {
              mass: calmMass,
              luminosity,
              radius: smaller * giantRadius(calmMass, luminosity),
            })
          },
        },
        {
          kind: 'last-giant',
          start: ageAt(0.98),
          end: ageAt(1),
          share: 0.12,
          at: (progress) => {
            const luminosity = blend(calm * 1.5, brightest, progress)
            const nowMass = lose(lostOnBranch + (1 - lostOnBranch) * progress ** 4)
            return state('last-giant', ageAt(0.98 + 0.02 * progress), {
              mass: nowMass,
              luminosity,
              radius: smaller ** (1 - progress) * giantRadius(nowMass, luminosity),
            })
          },
        },
      )
    }
  }
  return {
    phases: [first, ...later, remnantPhase('white-dwarf', remnantMass, ageAt(1), later.at(-1)?.at(1).luminosity)],
    remnant: 'white-dwarf',
    remnantMass,
    finalMass: remnantMass,
    explodes: false,
  }
}

function violentLife(mass: number, collapse: Collapse): StarLife {
  const finalMass = massBeforeCollapse(mass)
  const massAfterStable = mass - 0.3 * (mass - finalMass)
  const first = stable(mass, massAfterStable)
  const old = first.at(1)
  const brightest = 10 ** interpolate([[8, 4.55], [12, 4.8], [15, 5], [20, 5.2], [25, 5.4], [40, 5.7], [60, 5.95]], mass)
  const stripped = mass >= STRIPPED_FROM
  const end = first.end * 1.12
  const supergiant: Phase = {
    kind: 'supergiant',
    start: first.end,
    end,
    share: 0.36,
    at: (progress) => {
      const nowMass = massAfterStable + (finalMass - massAfterStable) * progress
      const luminosity = blend(old.luminosity, brightest, Math.min(1, progress * 2))
      const large = giantRadius(nowMass, luminosity)
      const radius = stripped
        ? Math.exp(
            interpolate(
              [[0, Math.log(old.radius)], [0.25, Math.log(400)], [0.4, Math.log(400)], [0.65, Math.log(2)]],
              progress,
            ),
          )
        : blend(old.radius, large, Math.min(1, progress * 4))
      return state('supergiant', first.end + (end - first.end) * progress, { mass: nowMass, luminosity, radius })
    },
  }
  const remnant: Remnant = mass < BLACK_HOLE_FROM ? 'neutron-star' : 'black-hole'
  const explodes = remnant === 'neutron-star' || collapse === 'explosion'
  // On average about 9 Suns if only the core collapses, and nearly everything if nothing is thrown off (Sukhbold et al. 2016).
  const remnantMass = remnant === 'neutron-star' ? 1.4 : finalMass * (explodes ? 0.55 : 0.9)
  return {
    phases: [first, supergiant, remnantPhase(remnant, remnantMass, end)],
    remnant,
    remnantMass,
    finalMass,
    explodes,
  }
}

/** Years since the end of the star. The first years pass slowly on the timeline, the last billions quickly. */
const remnantAge = (progress: number) => REMNANT_YEARS ** progress

const KM_PER_SUN_RADIUS = 695_700
const NEUTRON_STAR_RADIUS_KM = 12

/** A white dwarf is the bared core of the star before it, so it does not start brighter than that star ended. */
function remnantPhase(kind: Remnant, mass: number, start: number, brightest = Infinity): Phase {
  return {
    kind,
    start,
    end: start + REMNANT_YEARS,
    share: 0.24,
    at: (progress) => {
      const years = remnantAge(progress)
      const now = { mass, ...remnantLight(kind, mass, years, brightest) }
      return state(kind, start + years, now)
    },
  }
}

function remnantLight(
  kind: Remnant,
  mass: number,
  years: number,
  brightest: number,
): { luminosity: number; radius: number } {
  switch (kind) {
    case 'white-dwarf':
      // Cools by a power law. The factor matches a typical white dwarf one billion years after its birth.
      return {
        luminosity: Math.min(100, brightest, 6.6e-4 * (years / 1e9) ** -1.18),
        radius: 0.0127 * (mass / 0.6) ** (-1 / 3),
      }
    case 'neutron-star':
      // About a million degrees after ten thousand years. After a million years it cools much faster.
      return {
        luminosity: 0.27 * (Math.min(years, 1e6) / 1e4) ** -0.4 * (Math.max(years, 1e6) / 1e6) ** -2,
        radius: NEUTRON_STAR_RADIUS_KM / KM_PER_SUN_RADIUS,
      }
    case 'black-hole':
      return { luminosity: 0, radius: (2.953 * mass) / KM_PER_SUN_RADIUS }
  }
}
