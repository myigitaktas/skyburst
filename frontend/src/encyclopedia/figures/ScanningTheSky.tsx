import { geoPath } from 'd3-geo'
import { skyProjection } from '../../sky/projection'
import { FIGURE_HEIGHT, FIGURE_WIDTH, Figure, range } from './Figure'

const path = geoPath(skyProjection(FIGURE_WIDTH, FIGURE_HEIGHT, 12))

/** The strip runs from one pole of the orbit towards the other, so it is a line of constant longitude here. */
const strip = (ra: number) =>
  path({ type: 'LineString', coordinates: range(-80, 80, 40).map((dec) => [ra, dec]) }) ?? ''

export function ScanningTheSky() {
  return (
    <Figure
      description="A map of the sky with a narrow strip that moves across it."
      caption="A narrow strip of view sweeps over the sky during each orbit. Orbit and map are aligned here for clarity."
    >
      <path className="figure-sky" d={path({ type: 'Sphere' }) ?? ''} />
      {[285, 265, 245, 225].map((ra, index) => (
        <path key={ra} className="strip" d={strip(ra)} opacity={0.15 + index * 0.15} />
      ))}
      <path className="strip" d={strip(205)} />
      <path className="arrow" d="M345,125H420m-9,-6l9,6l-9,6" />
      <text x={345} y={112}>
        one orbit takes 90 minutes
      </text>
    </Figure>
  )
}
