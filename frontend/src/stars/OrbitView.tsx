import { EARTH_DISTANCE_IN_SUN_RADII, habitableZone } from './physics'
import { PLANET_TYPES, planetRadius } from './planet'
import type { Orbit, PlanetStory, Simulation } from './simulate'
import { PHASES, SURFACES } from './format'

const HALF = 250
/** Distances below this many astronomical units are drawn to scale, larger ones are squeezed together. */
const SQUEEZE_FROM = 0.01
const squeeze = (distance: number) => Math.log1p(distance / SQUEEZE_FROM)

interface Props {
  simulation: Simulation
  /** Index into the states of the simulation. */
  step: number
  /** Off for people who prefer no movement. */
  moving: boolean
}

export function OrbitView({ simulation, step, moving }: Props) {
  const { stars, planets, life, end } = simulation
  const star = stars[step]
  if (!star) return null

  const scale = (HALF - 25) / squeeze(farthest(simulation))
  const length = (distance: number) => scale * squeeze(distance)
  const progress = step / stars.length
  const sinceEnd = Math.max(0, (progress - end) / (1 - end))

  const isHole = star.phase === 'black-hole'
  const radius = Math.max(length(star.radius / EARTH_DISTANCE_IN_SUN_RADII), isHole ? 6 : 3)
  const zone = star.temperature === null ? null : habitableZone(star.luminosity, star.temperature)
  const color = starColor(star.temperature ?? 0)

  return (
    <svg
      className="orbits"
      viewBox={`${-HALF} ${-HALF} ${2 * HALF} ${2 * HALF}`}
      role="img"
      aria-label={describe(simulation, step)}
    >
      {zone && zone.outer > SQUEEZE_FROM / 10 && (
        <path className="habitable" d={ring(Math.min(length(zone.inner), 2 * HALF), Math.min(length(zone.outer), 2 * HALF))} />
      )}
      {planets.map(({ planet, states }) => {
        const state = states[step]
        return state && !state.gone ? <path key={planet.id} className="orbit" d={ellipse(state.orbit, length)} /> : null
      })}
      {star.temperature !== null && <circle r={radius * 1.25 + 4} fill={color} opacity={0.18} />}
      <circle r={radius} className={isHole ? 'hole' : undefined} fill={isHole ? undefined : color} />
      {life.explodes && progress >= end && sinceEnd < 0.3 && (
        <circle className="blast" r={20 + sinceEnd * 1100} opacity={1 - sinceEnd / 0.3} />
      )}
      {planets.map((story) => (
        <PlanetDot
          key={story.planet.id}
          story={story}
          step={step}
          turned={moving ? progress : 0}
          turnedAtEnd={moving ? end : 0}
          sinceEnd={sinceEnd}
          length={length}
        />
      ))}
    </svg>
  )
}

/** The largest distance that has to fit into the drawing at any time, so that it needs no zooming. */
function farthest({ stars, planets }: Simulation): number {
  const largest = Math.max(...stars.map((star) => star.radius)) / EARTH_DISTANCE_IN_SUN_RADII
  const orbits = planets.flatMap(({ states }) =>
    states.filter((state) => !state.gone).map(({ orbit }) => orbit.distance * (1 + orbit.eccentricity)),
  )
  return Math.max(largest, 0.05, ...orbits)
}

interface DotProps {
  story: PlanetStory
  step: number
  /** Part of the timeline that has passed, which moves the planet along its orbit. */
  turned: number
  turnedAtEnd: number
  sinceEnd: number
  length: (distance: number) => number
}

function PlanetDot({ story: { planet, states }, step, turned, turnedAtEnd, sinceEnd, length }: DotProps) {
  const state = states[step]
  if (!state || state.gone === 'swallowed' || state.gone === 'destroyed') return null

  // Inner planets move faster. Their true speeds differ too much to be shown.
  const turns = Math.min(30, 12 / Math.sqrt(planet.distance))
  const angleAt = (part: number) => 2 * Math.PI * (part * turns + planet.id * 0.382)
  let [x, y] = place(state.orbit, angleAt(turned), length)
  if (state.gone === 'thrown-out') {
    // Leaves in the direction in which it was moving when the star exploded.
    const angle = angleAt(turnedAtEnd)
    const start = place({ distance: state.orbit.distance, eccentricity: 0 }, angle, length)
    x = start[0] - Math.sin(angle) * sinceEnd * 700
    y = start[1] - Math.cos(angle) * sinceEnd * 700
  }
  const size = Math.min(9, 3.5 + 1.6 * Math.log1p(planetRadius(planet)))
  const color = state.surface === 'molten' ? '#ff5a2a' : state.surface === 'dry' || state.surface === 'core' ? '#8d8a88' : PLANET_TYPES[planet.type].color
  return (
    <g className="planet" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {state.hasAir && <circle r={size + 2.5} fill={color} opacity={0.3} />}
      <circle r={size} fill={color} />
      <text y={-size - 6} textAnchor="middle">
        {planet.name}
      </text>
    </g>
  )
}

type Point = [x: number, y: number]

/** Position on an orbit with the star in one focus. The angle grows evenly with time. */
function place({ distance, eccentricity: e }: Orbit, angle: number, length: (distance: number) => number): Point {
  const mean = angle % (2 * Math.PI)
  let eccentric = e > 0.8 ? Math.PI : mean
  for (let round = 0; round < 12; round++) {
    eccentric -= (eccentric - e * Math.sin(eccentric) - mean) / (1 - e * Math.cos(eccentric))
  }
  const x = Math.cos(eccentric) - e
  const y = Math.sqrt(1 - e * e) * Math.sin(eccentric)
  const direction = Math.atan2(y, x)
  const r = length(distance * Math.hypot(x, y))
  return [r * Math.cos(direction), -r * Math.sin(direction)]
}

function ellipse({ distance, eccentricity: e }: Orbit, length: (distance: number) => number): string {
  if (e === 0) return circle(length(distance))
  const points = Array.from({ length: 120 }, (_, index) => {
    const angle = (2 * Math.PI * index) / 120
    const r = length((distance * (1 - e * e)) / (1 + e * Math.cos(angle)))
    return `${(r * Math.cos(angle)).toFixed(1)},${(-r * Math.sin(angle)).toFixed(1)}`
  })
  return `M${points.join('L')}Z`
}

const circle = (r: number) => `M${r},0A${r},${r},0,1,0,${-r},0A${r},${r},0,1,0,${r},0Z`

const ring = (inner: number, outer: number) => circle(outer) + circle(inner)

const COLORS: [temperature: number, rgb: [number, number, number]][] = [
  [2500, [255, 122, 66]],
  [3500, [255, 160, 96]],
  [5000, [255, 214, 158]],
  [5800, [255, 243, 220]],
  [7500, [240, 243, 255]],
  [10_000, [205, 219, 255]],
  [30_000, [165, 192, 255]],
]

/** Roughly how the star would look, from red over white to blue. */
export function starColor(temperature: number): string {
  let previous = COLORS[0]
  for (const next of COLORS) {
    if (temperature <= next[0] && previous) {
      const share = next === previous ? 0 : (temperature - previous[0]) / (next[0] - previous[0])
      return `rgb(${previous[1].map((from, index) => Math.round(from + ((next[1][index] ?? from) - from) * share)).join(' ')})`
    }
    previous = next
  }
  return `rgb(${previous?.[1].join(' ')})`
}

function describe({ stars, planets }: Simulation, step: number): string {
  const star = stars[step]
  const list = planets.map(({ planet, states }) => {
    const state = states[step]
    return `${planet.name}: ${state?.gone ? state.gone.replace('-', ' ') : SURFACES[state?.surface ?? 'land'].toLowerCase()}`
  })
  return `${star ? PHASES[star.phase] : 'Star'} seen from above with its planets. ${list.join('. ')}`
}
