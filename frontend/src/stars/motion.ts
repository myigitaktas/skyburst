import type { Orbit, PlanetState, PlanetStory } from './simulate'

/** Where planets are drawn. The star is at the centre, and y grows downwards as on the screen. */

type Point = [x: number, y: number]
/** Turns a distance in astronomical units into one in the drawing. */
type Scale = (distance: number) => number

/** Inner planets move faster. Their true speeds differ too much to be shown. */
const turnsAtFirst = (distance: number) => Math.min(30, 12 / Math.sqrt(distance))

/** Direction of a planet as long as its orbit is a circle. */
export const direction = ({ planet, states }: PlanetStory, step: number): number =>
  2 * Math.PI * ((states[step]?.turned ?? 0) * turnsAtFirst(planet.distance) + planet.id * 0.382)

const point = (angle: number, r: number): Point => [r * Math.cos(angle), -r * Math.sin(angle)]

/** A point on an orbit with the star in one focus. The angle counts from the point nearest to the star. */
export function orbitPoint({ distance, eccentricity: e }: Orbit, angle: number, nearest: number, scale: Scale): Point {
  return point(nearest + angle, scale((distance * (1 - e * e)) / (1 + e * Math.cos(angle))))
}

export function planetPosition(
  story: PlanetStory,
  step: number,
  endStep: number,
  { orbit, gone }: Pick<PlanetState, 'orbit' | 'gone'>,
  scale: Scale,
): Point {
  const now = direction(story, step)
  const atEnd = direction(story, endStep)
  if (gone === 'thrown-out') {
    // Flies straight on, as fast as it was moving when the star exploded.
    const [x, y] = point(atEnd, scale(orbit.distance))
    const flown = now - atEnd
    return [x + y * flown, y - x * flown]
  }
  if (orbit.eccentricity === 0) return point(now, scale(orbit.distance))
  // An explosion leaves the planet at the nearest point of its new orbit, because it is suddenly too fast for a circle.
  return orbitPoint(orbit, trueAngle(now - atEnd, orbit.eccentricity), atEnd, scale)
}

/** Angle seen from the star, after a part of the orbital period. Planets are fast near the star and slow far away. */
function trueAngle(elapsed: number, e: number): number {
  const mean = elapsed % (2 * Math.PI)
  let eccentric = e > 0.8 ? Math.PI : mean
  for (let round = 0; round < 12; round++) {
    eccentric -= (eccentric - e * Math.sin(eccentric) - mean) / (1 - e * Math.cos(eccentric))
  }
  return Math.atan2(Math.sqrt(1 - e * e) * Math.sin(eccentric), Math.cos(eccentric) - e)
}
