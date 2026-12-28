import { describe, expect, it } from 'vitest'
import { examples } from './examples'
import { planetPosition } from './motion'
import { simulate } from './simulate'

const heavyStars = examples.filter((example) => example.starMass >= 8)
const cases = heavyStars.flatMap((example) =>
  (['explosion', 'quiet'] as const).map((collapse) => [`${example.title}, ${collapse}`, { ...example, collapse }] as const),
)

describe.each(cases)('planets of the example %s', (_, { starMass, planets, collapse }) => {
  const { planets: stories, stars, end } = simulate(starMass, planets, collapse)
  const endStep = Math.round(end * stars.length)
  const remaining = stories.filter(({ states }) => {
    const gone = states[endStep]?.gone
    return gone === null || gone === 'thrown-out'
  })

  it('neither jump nor speed up when the star dies', () => {
    expect(remaining.length).toBeGreaterThan(0)
    for (const story of remaining) {
      const at = (step: number) => {
        const state = story.states[step]
        if (!state) throw new Error(`No state at step ${step}`)
        return planetPosition(story, step, endStep, state, (distance) => distance)
      }
      const moved = (step: number) => {
        const [x, y] = at(step)
        const [previousX, previousY] = at(step - 1)
        return Math.hypot(x - previousX, y - previousY)
      }
      const before = moved(endStep - 1)
      for (let step = endStep; step < stars.length; step++) expect(moved(step)).toBeLessThan(before * 1.05)
    }
  })
})
