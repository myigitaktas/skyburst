import { FATES, SURFACES, airReport, celsius, clockDifference, number, years } from './format'
import { LogSlider } from './LogSlider'
import { orbitalPeriod, secondsLostPerYear } from './physics'
import {
  FIELDS,
  MAX_DISTANCE,
  MIN_DISTANCE,
  PLANET_TYPES,
  escapeSpeed,
  gravity,
  withType,
  type MagneticField,
  type Planet,
  type PlanetType,
} from './planet'
import type { PlanetState, PlanetStory } from './simulate'
import type { StarState } from './starLife'

interface Props {
  story: PlanetStory
  star: StarState
  step: number
  onChange: (planet: Planet) => void
  onRemove: () => void
}

export function PlanetCard({ story: { planet, fate, wetYears, states }, star, step, onChange, onRemove }: Props) {
  const state = states[step]
  if (!state) return null
  const type = PLANET_TYPES[planet.type]
  return (
    <li className="panel planet-card">
      <h4>
        <span className="planet-color" style={{ background: type.color }} />
        {planet.name || 'Unnamed planet'}
      </h4>
      <p className={`fate ${fate}`}>
        {state.gone ? FATES[state.gone] : `In the end: ${FATES[fate]}`}
      </p>
      {state.gone && state.gone !== 'thrown-out' ? (
        <p>Nothing is left of it.</p>
      ) : (
        <Conditions planet={planet} state={state} star={star} />
      )}
      {wetYears > 0 && <p className="muted">Liquid oceans for {years(wetYears)} in total.</p>}
      <details>
        <summary>Change this planet</summary>
        <div className="planet-settings">
          <label>
            Name
            <input
              value={planet.name}
              maxLength={20}
              onChange={(event) => onChange({ ...planet, name: event.target.value })}
            />
          </label>
          <label>
            Type
            <select value={planet.type} onChange={(event) => onChange(withType(planet, event.target.value as PlanetType))}>
              {Object.entries(PLANET_TYPES).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <p className="muted">{type.like}.</p>
          <LogSlider
            label="Mass"
            min={type.mass[0]}
            max={type.mass[1]}
            value={planet.mass}
            text={massText(planet)}
            onChange={(mass) => onChange({ ...planet, mass })}
          />
          <LogSlider
            label="Distance at the start"
            min={MIN_DISTANCE}
            max={MAX_DISTANCE}
            value={planet.distance}
            text={`${number(planet.distance)} × Earth–Sun`}
            onChange={(distance) => onChange({ ...planet, distance })}
          />
          <label>
            Magnetic field
            <select
              value={planet.field}
              onChange={(event) => onChange({ ...planet, field: event.target.value as MagneticField })}
            >
              {Object.entries(FIELDS).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="link" onClick={onRemove}>
            Remove {planet.name || 'this planet'}
          </button>
        </div>
      </details>
    </li>
  )
}

function Conditions({ planet, state, star }: { planet: Planet; state: PlanetState; star: StarState }) {
  const free = state.gone === 'thrown-out'
  const { distance, eccentricity } = state.orbit
  const width = star.radius / distance
  const facts: [label: string, value: string][] = [
    ['Temperature', celsius(state.temperature)],
    ['Surface', SURFACES[state.surface]],
    ['Air', airReport(state)],
    ['Distance', free ? 'Drifting without a star' : `${number(distance)} × Earth–Sun${eccentricity > 0.01 ? ', on average' : ''}`],
  ]
  if (!free) {
    facts.push(
      ['One year lasts', years(orbitalPeriod(star.mass, distance))],
      ['Starlight', `${number(state.sunlight)} × Earth`],
      ['Star in its sky', star.phase === 'black-hole' ? 'Dark' : `${number(width)} × as wide as our Sun`],
      ['Its clocks run', clockDifference(secondsLostPerYear(star.mass, distance))],
    )
  }
  facts.push(['Gravity', `${number(gravity(planet))} × Earth`], ['Speed to escape', `${number(escapeSpeed(planet))} km/s`])
  return (
    <dl>
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const massText = ({ type, mass }: Planet) =>
  type === 'gas' && mass >= 100 ? `${number(mass / 317.8)} × Jupiter` : `${number(mass)} × Earth`
