import { geoCircle, geoPath } from 'd3-geo'
import { describe, expect, it } from 'vitest'
import { galacticPlane, skyProjection } from './projection'

const project = (ra: number, dec: number) => {
  const point = skyProjection(800, 400, 0)([ra, dec])
  if (!point) throw new Error('not projected')
  return point
}

describe('sky projection', () => {
  it('puts RA 180° in the centre and increases RA to the left', () => {
    const [x, y] = project(180, 0)
    expect(x).toBeCloseTo(400)
    expect(y).toBeCloseTo(200)
    expect(project(200, 0)[0]).toBeLessThan(400)
    expect(project(180, 40)[1]).toBeLessThan(200)
  })

  it('draws equal areas for equal regions, wherever they are', () => {
    const path = geoPath(skyProjection(800, 400, 0))
    const area = (ra: number, dec: number) => path.area(geoCircle().center([ra, dec]).radius(5)())
    expect(area(180, 70) / area(180, 0)).toBeCloseTo(1, 1)
    expect(area(359, 20) / area(180, 0)).toBeCloseTo(1, 1)
  })

  it('places the galactic centre in Sagittarius', () => {
    const [ra, dec] = galacticPlane(0)
    expect(ra).toBeCloseTo(266.4, 1)
    expect(dec).toBeCloseTo(-28.94, 1)
  })
})
