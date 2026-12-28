import { describe, expect, it } from 'vitest'
import { examples, solarSystem } from './examples'
import { eventHorizonKm, habitableZone, hoveringClock, orbitingClock, secondsLostPerYear } from './physics'
import type { Planet } from './planet'
import { orbitAfterExplosion, simulate } from './simulate'
import { MAX_STAR_MASS, MIN_STAR_MASS, starLife, type Collapse } from './starLife'

const SUN_AGE = 4.57e9

const planet = (part: Partial<Planet>): Planet => ({
  id: 0,
  name: 'Test',
  type: 'ocean',
  mass: 1,
  distance: 1,
  field: 'earth',
  ...part,
})

const fateOf = (starMass: number, part: Partial<Planet>, collapse?: Collapse) =>
  simulate(starMass, [planet(part)], collapse).planets[0]?.fate

describe('the Sun', () => {
  const sun = simulate(1, solarSystem.planets)
  const today = sun.stars.findIndex((star) => star.age >= SUN_AGE)
  const planetToday = (name: string) => sun.planets.find((story) => story.planet.name === name)?.states[today]

  it('looks as it does today at its present age', () => {
    expect(sun.stars[today]?.luminosity).toBeCloseTo(1, 1)
    expect(sun.stars[today]?.radius).toBeCloseTo(1, 1)
    expect(sun.stars[today]?.temperature).toBeCloseTo(5772, -2.5)
  })

  it('swells to about the size that detailed models predict', () => {
    const largest = Math.max(...sun.stars.map((star) => star.radius))
    expect(largest).toBeGreaterThan(200)
    expect(largest).toBeLessThan(280)
  })

  it('gives its planets roughly their real temperatures', () => {
    expect(planetToday('Venus')?.temperature).toBeCloseTo(737, -1.5)
    expect(planetToday('Earth')?.temperature).toBeCloseTo(288, -1)
    expect(planetToday('Mars')?.temperature).toBeCloseTo(210, -1)
    expect(planetToday('Jupiter')?.temperature).toBeCloseTo(124, -1)
  })

  it('has taken the air of Mercury and Mars only', () => {
    expect(['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter'].map((name) => planetToday(name)?.hasAir)).toEqual([
      false,
      true,
      true,
      false,
      true,
    ])
  })

  it('swallows the inner planets and spares the others', () => {
    expect(sun.planets.map((story) => story.fate)).toEqual(['swallowed', 'swallowed', 'swallowed', 'survives', 'survives'])
  })

  it('boils the oceans of the Earth in about a billion years', () => {
    const boiled = sun.moments.find((moment) => moment.planet === 'Earth' && moment.text.includes('boils'))
    expect((boiled?.age ?? 0) - SUN_AGE).toBeGreaterThan(0.5e9)
    expect((boiled?.age ?? 0) - SUN_AGE).toBeLessThan(1.5e9)
  })
})

describe('the end of a star', () => {
  it.each([
    [0.1, 'white-dwarf'],
    [7.9, 'white-dwarf'],
    [8, 'neutron-star'],
    [24, 'neutron-star'],
    [25, 'black-hole'],
  ])('of %d Suns is a %s', (mass, remnant) => {
    expect(starLife(mass).remnant).toBe(remnant)
  })

  it('comes earlier for heavier stars', () => {
    const ages = [0.1, 0.5, 1, 5, 20, 60].map((mass) => starLife(mass).phases.at(-1)?.start ?? 0)
    expect(ages).toEqual(ages.toSorted((a, b) => b - a))
  })

  it('throws planets out if more than half of the mass is lost', () => {
    expect(orbitAfterExplosion(1, 10, 4.9)).toBeNull()
    expect(orbitAfterExplosion(1, 10, 8)).toEqual({ distance: 8 / 6, eccentricity: 0.25 })
    expect(fateOf(15, { type: 'gas', mass: 1500, distance: 30 })).toBe('thrown-out')
  })

  it('destroys close planets if it explodes, but not if it is quiet', () => {
    // At this distance the star itself does not reach the planet.
    expect(fateOf(40, { distance: 5 }, 'explosion')).toBe('destroyed')
    expect(fateOf(40, { distance: 5 }, 'quiet')).toBe('burned')
  })
})

it('gives sensible numbers for every star and planet', () => {
  const planets = [0.01, 0.3, 100].flatMap((distance) => [
    planet({ distance, type: 'gas', mass: 10 }),
    planet({ distance, type: 'ice', mass: 0.01, field: 'none' }),
  ])
  for (let mass = MIN_STAR_MASS; mass <= MAX_STAR_MASS; mass *= 1.07) {
    const { stars, planets: stories, moments } = simulate(mass, planets)
    stars.forEach((star, index) => {
      expect(star.age).toBeGreaterThanOrEqual(stars[index - 1]?.age ?? 0)
      expect(star.mass).toBeLessThanOrEqual((stars[index - 1]?.mass ?? mass) + 1e-9)
      expect(star.radius).toBeGreaterThan(0)
      expect(star.luminosity).toBeGreaterThanOrEqual(0)
    })
    for (const { states } of stories) {
      expect(states).toHaveLength(stars.length)
      expect(states.every((state) => Number.isFinite(state.temperature) && state.temperature > 0)).toBe(true)
    }
    expect(moments.every((moment) => moment.progress >= 0 && moment.progress < 1)).toBe(true)
  }
})

it('starts every example with different fates or remnants', () => {
  const outcomes = examples.map(({ starMass, planets, collapse }) => {
    const { life, planets: stories } = simulate(starMass, planets, collapse)
    return `${life.remnant} ${stories.map((story) => story.fate).join()}`
  })
  expect(new Set(outcomes).size).toBe(examples.length)
})

describe('physics', () => {
  it('puts the Earth inside the habitable zone', () => {
    const { inner, outer } = habitableZone(1, 5780)
    expect(inner).toBeCloseTo(0.95, 2)
    expect(outer).toBeCloseTo(1.68, 2)
  })

  it('slows clocks near a black hole as relativity predicts', () => {
    const horizon = eventHorizonKm(10)
    expect(horizon).toBeCloseTo(29.5, 1)
    expect(orbitingClock(10, 3 * horizon)).toBeCloseTo(Math.SQRT1_2, 5)
    expect(hoveringClock(10, (4 / 3) * horizon)).toBeCloseTo(0.5, 5)
    expect(secondsLostPerYear(1, 1)).toBe(0)
    expect(secondsLostPerYear(10, 1)).toBeCloseTo(4.2, 1)
  })
})
