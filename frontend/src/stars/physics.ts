/** Small formulas shared by the star and its planets. Masses are in Suns or Earths, distances in astronomical units. */

export const EARTH_DISTANCE_IN_SUN_RADII = 215.03
export const KM_PER_AU = 1.495979e8
export const SECONDS_PER_YEAR = 3.15576e7
const SUN_TEMPERATURE = 5772
/** Half the Schwarzschild radius of the Sun: G M / c². */
const SUN_GRAVITY_KM = 1.47663

/** Straight lines between known points. Beyond the ends the last value is kept. */
export function interpolate(points: readonly (readonly [x: number, y: number])[], x: number): number {
  let previous = points[0]
  if (!previous) throw new Error('No points to interpolate between')
  for (const point of points) {
    if (x <= point[0]) {
      const width = point[0] - previous[0]
      return width === 0 ? point[1] : previous[1] + ((point[1] - previous[1]) * (x - previous[0])) / width
    }
    previous = point
  }
  return previous[1]
}

/** Goes from one positive number to another in equal ratios. */
export const blend = (from: number, to: number, share: number): number => from * (to / from) ** share

/** Surface temperature of a star in kelvin, from its light and its size. */
export const starTemperature = (luminosity: number, radius: number): number =>
  SUN_TEMPERATURE * (luminosity / radius ** 2) ** 0.25

/** Starlight that arrives, compared with the Earth today. */
export const sunlight = (luminosity: number, distance: number): number => luminosity / distance ** 2

type HabitableEdge = readonly [number, number, number, number, number]
/** Coefficients for a planet of one Earth mass, from table 1 of Kopparapu et al. (2014). */
const TOO_HOT: HabitableEdge = [1.107, 1.332e-4, 1.58e-8, -8.308e-12, -1.931e-15]
const TOO_COLD: HabitableEdge = [0.356, 6.171e-5, 1.698e-9, -3.198e-12, -5.575e-16]

/** The most and the least starlight with which water can stay liquid. */
export function habitableSunlight(temperature: number): { most: number; least: number } {
  // The published fit covers only these temperatures.
  const t = Math.min(7200, Math.max(2600, temperature)) - 5780
  const at = ([s, a, b, c, d]: HabitableEdge) => s + a * t + b * t ** 2 + c * t ** 3 + d * t ** 4
  return { most: at(TOO_HOT), least: at(TOO_COLD) }
}

export function habitableZone(luminosity: number, temperature: number): { inner: number; outer: number } {
  const { most, least } = habitableSunlight(temperature)
  return { inner: Math.sqrt(luminosity / most), outer: Math.sqrt(luminosity / least) }
}

/** Length of a year in Earth years. */
export const orbitalPeriod = (starMass: number, distance: number): number => Math.sqrt(distance ** 3 / starMass)

const schwarzschildRadiusKm = (mass: number): number => 2 * SUN_GRAVITY_KM * mass

export const eventHorizonKm = schwarzschildRadiusKm

/** How fast a clock on a circular orbit runs, compared with one far away. Below three horizon radii no orbit is stable. */
export const orbitingClock = (mass: number, km: number): number =>
  Math.sqrt(Math.max(0, 1 - (1.5 * schwarzschildRadiusKm(mass)) / km))

/** How fast the clock of a spaceship runs that holds its place with its engines. */
export const hoveringClock = (mass: number, km: number): number =>
  Math.sqrt(Math.max(0, 1 - schwarzschildRadiusKm(mass) / km))

/** Seconds per year by which a planet's clock falls behind one on the Earth's orbit today. Negative if it runs ahead. */
export function secondsLostPerYear(starMass: number, distance: number): number {
  // 1 - sqrt(1 - x) loses all its digits when x is tiny, this form does not.
  const slowdown = (mass: number, au: number) => {
    const x = (3 * SUN_GRAVITY_KM * mass) / (au * KM_PER_AU)
    return x / (1 + Math.sqrt(Math.max(0, 1 - x)))
  }
  return (slowdown(starMass, distance) - slowdown(1, 1)) * SECONDS_PER_YEAR
}

/** Closer than this, the star's gravity tears a planet apart (Roche limit). */
export function tearingDistanceKm(starMass: number, planetMass: number, planetRadius: number): number {
  const sunInEarthMasses = 332_946
  return 2.44 * planetRadius * 6371 * ((starMass * sunInEarthMasses) / planetMass) ** (1 / 3)
}
