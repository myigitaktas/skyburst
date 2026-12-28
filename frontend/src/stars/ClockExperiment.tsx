import { useState } from 'react'
import { duration, number } from './format'
import { KM_PER_AU, eventHorizonKm, hoveringClock, orbitingClock, tearingDistanceKm } from './physics'
import type { StarLife } from './starLife'

const POSITIONS = 1000
/** The closest approach, as a part of the distance to the centre. */
const CLOSEST = 1e-4
const NEUTRON_STAR_SURFACE_KM = 12

export function ClockExperiment({ life: { remnant, remnantMass } }: { life: StarLife }) {
  const [position, setPosition] = useState(700)
  if (remnant === 'white-dwarf') {
    return (
      <section>
        <h3>Slow clocks</h3>
        <p>
          Time runs noticeably slower only near a neutron star or a black hole. Choose a star of 8 Suns or more to try it.
        </p>
      </section>
    )
  }

  const hole = remnant === 'black-hole'
  const edge = hole ? eventHorizonKm(remnantMass) : NEUTRON_STAR_SURFACE_KM
  const farthest = KM_PER_AU / edge
  // Counts from the edge, because everything interesting happens close to it.
  const km = edge * (1 + farthest * (CLOSEST / farthest) ** (position / POSITIONS))
  const hour = 3600 / hoveringClock(remnantMass, km)
  const lastOrbit = 3 * eventHorizonKm(remnantMass)
  const torn = km < tearingDistanceKm(remnantMass, 1, 1)
  const distance = `${number(km)} km`
  const extra = hour - 3600

  return (
    <section>
      <h3>Slow clocks</h3>
      <p>
        Fly a spaceship towards the {hole ? 'black hole' : 'neutron star'} that this star leaves behind. Its engines hold
        it in place, and its clock ticks slower the closer it gets.
      </p>
      <div className="slider">
        <label htmlFor="approach">Move closer</label>
        <output htmlFor="approach">{distance} from the centre</output>
        <input
          id="approach"
          type="range"
          min={0}
          max={POSITIONS}
          value={position}
          aria-valuetext={`${distance} from the centre`}
          onChange={(event) => setPosition(Number(event.target.value))}
        />
      </div>
      <p className="clock-result">
        One hour on board is {extra < 60 ? `one hour and ${duration(extra)}` : duration(hour)} far away.
      </p>
      <p>
        {torn
          ? 'A planet like the Earth would already be torn apart here, because gravity pulls much harder on its near side than on its far side.'
          : 'A planet like the Earth could still stay in one piece here.'}{' '}
        {hole &&
          (km < lastOrbit
            ? `Below ${number(lastOrbit)} km nothing can circle the hole any more. Only engines help.`
            : `The closest possible orbit is at ${number(lastOrbit)} km, where one hour lasts ${duration(3600 / orbitingClock(remnantMass, lastOrbit * 1.0000001))} far away.`)}
      </p>
      {hole && <p className="muted">This assumes a black hole that does not rotate. Its edge is {number(edge)} km from the centre.</p>}
    </section>
  )
}
