import { geoPath } from 'd3-geo'
import { createContext, useContext, type ReactNode } from 'react'
import type { SkyEvent } from '../api'
import { SkyChart } from '../sky/SkyMap'
import { MAP_HEIGHT, MAP_WIDTH, mapProjection } from '../sky/projection'
import { exampleWatch } from './examples'

type SkyPosition = [ra: number, dec: number]

/** Width of the visible part of the map. Arrows and labels scale with it, so they look the same in every picture. */
const VisibleWidth = createContext(MAP_WIDTH)

const path = geoPath(mapProjection)

interface Props {
  events?: SkyEvent[]
  watches?: boolean
  /** Centre of the picture. The whole map is shown if left out. */
  around?: SkyPosition
  width?: number
  /** The class of the map's part that is drawn in the pointer colour. */
  highlight?: 'milky-way' | 'region' | 'watch-region'
  children?: ReactNode
}

/** A part of the real map with something pointed out. The text next to it says the same, so it is hidden from readers. */
export function MapPicture({ events = [], watches = false, around, width = MAP_WIDTH, highlight, children }: Props) {
  const height = (width * MAP_HEIGHT) / MAP_WIDTH
  const [x, y] = (around && mapProjection(around)) ?? [MAP_WIDTH / 2, MAP_HEIGHT / 2]
  return (
    <div className={`map-picture ${highlight ? `highlight-${highlight}` : ''}`} inert>
      <SkyChart
        events={events}
        watches={watches ? [exampleWatch] : []}
        selectedId={null}
        onSelect={() => undefined}
        view={`${x - width / 2} ${y - height / 2} ${width} ${height}`}
      >
        <VisibleWidth value={width}>{children}</VisibleWidth>
      </SkyChart>
    </div>
  )
}

interface ArrowProps {
  to: SkyPosition
  /** Where the arrow starts, seen from its tip, in units of the map. */
  from: [x: number, y: number]
  label: string
}

export function Arrow({ to, from: [dx, dy], label }: ArrowProps) {
  const unit = useContext(VisibleWidth) / 100
  const [x, y] = mapProjection(to) ?? [0, 0]
  const length = Math.hypot(dx, dy)
  const gap = (2.2 * unit) / length
  const tip = [x + dx * gap, y + dy * gap] as const
  const angle = Math.atan2(dy, dx)
  const barb = (turn: number) =>
    `${tip[0] + 2.6 * unit * Math.cos(angle + turn)},${tip[1] + 2.6 * unit * Math.sin(angle + turn)}`
  return (
    <g className="pointer">
      <path d={`M${x + dx},${y + dy}L${tip.join()}M${barb(0.5)}L${tip.join()}L${barb(-0.5)}`} strokeWidth={0.7 * unit} />
      <text
        x={x + dx}
        y={y + dy + (dy < 0 ? -1.5 : 4.8) * unit}
        textAnchor="middle"
        fontSize={4.4 * unit}
      >
        {label}
      </text>
    </g>
  )
}

export function Label({ at, children }: { at: SkyPosition; children: string }) {
  const unit = useContext(VisibleWidth) / 100
  const [x, y] = mapProjection(at) ?? [0, 0]
  return (
    <g className="pointer">
      <text x={x} y={y} textAnchor="middle" fontSize={4.4 * unit}>
        {children}
      </text>
    </g>
  )
}

/** A line of constant right ascension or declination, drawn in the pointer colour. */
export function SkyLine({ from, to }: { from: SkyPosition; to: SkyPosition }) {
  // Many short steps, because the straight connection of two points on the sky is not a line of the grid.
  const steps = 60
  const coordinates = Array.from({ length: steps + 1 }, (_, step) => [
    from[0] + ((to[0] - from[0]) * step) / steps,
    from[1] + ((to[1] - from[1]) * step) / steps,
  ])
  return <path className="sky-line" d={path({ type: 'LineString', coordinates }) ?? ''} />
}
