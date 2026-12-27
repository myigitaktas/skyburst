import { geoProjection, type GeoProjection } from 'd3-geo'

const RAD = Math.PI / 180

/** Equal-area projection that shows the whole sky as an ellipse, so no region looks larger than it is. */
export function mollweideRaw(lambda: number, phi: number): [number, number] {
  let theta = phi
  if (Math.abs(phi) < Math.PI / 2 - 1e-9) {
    // Newton's method for 2θ + sin 2θ = π sin φ
    for (let i = 0; i < 50; i++) {
      const step =
        (2 * theta + Math.sin(2 * theta) - Math.PI * Math.sin(phi)) / (2 + 2 * Math.cos(2 * theta))
      theta -= step
      if (Math.abs(step) < 1e-9) break
    }
  }
  return [((2 * Math.SQRT2) / Math.PI) * lambda * Math.cos(theta), Math.SQRT2 * Math.sin(theta)]
}

/** East is to the left, because the sky is seen from inside the sphere. */
export function skyProjection(width: number, height: number, margin: number): GeoProjection {
  return geoProjection(mollweideRaw)
    .rotate([-180, 0])
    .reflectX(true)
    .precision(0.2)
    .fitExtent(
      [
        [margin, margin],
        [width - margin, height - margin],
      ],
      { type: 'Sphere' },
    )
}

export const MAP_WIDTH = 1000
export const MAP_HEIGHT = 510

/** The projection of the sky map. Anything drawn on top of the map has to use it as well. */
export const mapProjection = skyProjection(MAP_WIDTH, MAP_HEIGHT, 6)

export interface View {
  x: number
  y: number
  width: number
  height: number
}

/** The part of the map around a position, in the proportions of the whole map. */
export function viewAround(position: [ra: number, dec: number], width: number): View {
  const [x, y] = mapProjection(position) ?? [MAP_WIDTH / 2, MAP_HEIGHT / 2]
  const height = (width * MAP_HEIGHT) / MAP_WIDTH
  return { x: x - width / 2, y: y - height / 2, width, height }
}

/** Converts a galactic longitude on the plane of the Milky Way to right ascension and declination. */
export function galacticPlane(longitude: number): [number, number] {
  const poleRa = 192.85948
  const poleDec = 27.12825 * RAD
  const fromNode = (122.93192 - longitude) * RAD
  const dec = Math.asin(Math.cos(poleDec) * Math.cos(fromNode))
  const ra = poleRa + Math.atan2(Math.sin(fromNode), -Math.sin(poleDec) * Math.cos(fromNode)) / RAD
  return [(ra + 360) % 360, dec / RAD]
}
