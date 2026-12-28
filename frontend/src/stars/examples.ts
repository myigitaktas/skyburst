import type { Planet } from './planet'
import type { Collapse } from './starLife'

export interface Example {
  title: string
  starMass: number
  collapse: Collapse
  planets: Planet[]
}

const planets = (...list: Omit<Planet, 'id'>[]): Planet[] => list.map((planet, id) => ({ ...planet, id }))

export const solarSystem: Example = {
  title: 'Solar System',
  starMass: 1,
  collapse: 'explosion',
  planets: planets(
    { name: 'Mercury', type: 'rocky', mass: 0.055, distance: 0.387, field: 'none' },
    { name: 'Venus', type: 'rocky', mass: 0.815, distance: 0.723, field: 'none' },
    { name: 'Earth', type: 'ocean', mass: 1, distance: 1, field: 'earth' },
    { name: 'Mars', type: 'rocky', mass: 0.107, distance: 1.52, field: 'none' },
    { name: 'Jupiter', type: 'gas', mass: 318, distance: 5.2, field: 'strong' },
  ),
}

/** The planets around the other stars are invented. */
export const examples: Example[] = [
  solarSystem,
  {
    title: 'Red dwarf',
    starMass: 0.1,
    collapse: 'explosion',
    planets: planets(
      { name: 'Ember', type: 'rocky', mass: 1, distance: 0.015, field: 'none' },
      { name: 'Twin of Earth', type: 'ocean', mass: 1, distance: 0.035, field: 'earth' },
      { name: 'Super-Earth', type: 'ocean', mass: 6, distance: 0.045, field: 'strong' },
      { name: 'Snowball', type: 'ice', mass: 0.5, distance: 0.2, field: 'none' },
    ),
  },
  {
    title: 'Neutron star',
    starMass: 15,
    collapse: 'explosion',
    planets: planets(
      { name: 'Cinder', type: 'rocky', mass: 2, distance: 3, field: 'none' },
      { name: 'Ash', type: 'ocean', mass: 1, distance: 10.5, field: 'earth' },
      { name: 'Goliath', type: 'gas', mass: 1500, distance: 30, field: 'strong' },
      { name: 'Faraway', type: 'ocean', mass: 1, distance: 95, field: 'earth' },
    ),
  },
  {
    title: 'Black hole',
    starMass: 40,
    collapse: 'explosion',
    planets: planets(
      { name: 'Moth', type: 'rocky', mass: 1, distance: 0.5, field: 'none' },
      { name: 'Anvil', type: 'gas', mass: 600, distance: 12, field: 'strong' },
      { name: 'Outpost', type: 'ice', mass: 3, distance: 60, field: 'none' },
    ),
  },
]
