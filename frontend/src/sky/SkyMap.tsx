import { geoCircle, geoGraticule, geoPath } from 'd3-geo'
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import type { Messenger, SkyEvent, Watch } from '../api'
import { MESSENGERS, eventTitle } from '../format'
import { MAP_HEIGHT, MAP_WIDTH, galacticPlane, mapProjection, type View } from './projection'

const path = geoPath(mapProjection)

const outline = path({ type: 'Sphere' }) ?? ''
const grid = path(geoGraticule().step([30, 30]).extentMajor([[-180, -90], [180, 90]])()) ?? ''
const milkyWay =
  path({
    type: 'LineString',
    coordinates: Array.from({ length: 121 }, (_, i) => galacticPlane(i * 3)),
  }) ?? ''
const galacticCentre = mapProjection(galacticPlane(0)) ?? [0, 0]
const hourLabels = [3, 6, 9, 12, 15, 18, 21].map((hour) => ({
  text: `${hour}h`,
  point: mapProjection([hour * 15, 0]) ?? [0, 0],
}))
const declinationLabels = [-60, -30, 30, 60].map((dec) => ({
  text: `${dec > 0 ? '+' : '−'}${Math.abs(dec)}°`,
  point: mapProjection([180, dec]) ?? [0, 0],
}))

/** Shapes differ as well as colours, so the kinds stay distinguishable without colour vision. */
const MARKERS: Record<Messenger, string> = {
  ELECTROMAGNETIC: 'M-5,0a5,5 0 1,0 10,0a5,5 0 1,0 -10,0',
  GRAVITATIONAL_WAVE: 'M0,-7L7,0L0,7L-7,0Z',
  NEUTRINO: 'M0,-6.5L6.5,5H-6.5Z',
}

interface PlacedEvent {
  event: SkyEvent
  x: number
  y: number
  region: string | null
}

function place(event: SkyEvent): PlacedEvent[] {
  if (event.ra === null || event.dec === null) return []
  const point = mapProjection([event.ra, event.dec])
  if (!point) return []
  const region = event.errorRadius ? path(circle(event.ra, event.dec, event.errorRadius)) : null
  return [{ event, x: point[0], y: point[1], region }]
}

const circle = (ra: number, dec: number, radius: number) =>
  geoCircle().center([ra, dec]).radius(Math.min(radius, 179)).precision(3)()

interface Props {
  events: SkyEvent[]
  watches: Watch[]
  selectedId: string | null
  onSelect: (id: string) => void
  /** Extra SVG content drawn on top of the map. */
  children?: ReactNode
}

export function SkyMap(props: Props) {
  return (
    <figure className="sky-map">
      <SkyChart {...props} />
      <figcaption>
        {(Object.keys(MESSENGERS) as Messenger[]).map((messenger) => (
          <span key={messenger} className="legend-item">
            <MessengerIcon messenger={messenger} />
            {MESSENGERS[messenger].label}
          </span>
        ))}
        <span className="legend-note">
          Shaded areas show where the source may be. Right ascension grows to the left.
        </span>
      </figcaption>
    </figure>
  )
}

const WHOLE_MAP: View = { x: 0, y: 0, width: MAP_WIDTH, height: MAP_HEIGHT }

interface ChartProps extends Props {
  /** The part of the map to show. The whole map if left out. */
  view?: View
  /** Names every event, not only the selected one. */
  showNames?: boolean
}

/** The map without its legend. */
export function SkyChart({
  events,
  watches,
  selectedId,
  onSelect,
  children,
  view = WHOLE_MAP,
  showNames = false,
}: ChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  // Oldest first, so that the newest event is drawn on top.
  const placed = useMemo(() => events.flatMap(place).reverse(), [events])
  const labelled = placed
    .filter(({ event }) => showNames || event.id === hoveredId || event.id === selectedId)
    .sort((one, other) => one.y - other.y)
  // Markers grow a little when the map is enlarged, but far less than the map itself.
  const enlarged = view.width / MAP_WIDTH
  const scale = Math.min(1, 1.4 * enlarged ** 0.8)
  const middle = view.x + view.width / 2

  return (
    <svg
      className="sky-chart"
      viewBox={`${view.x} ${view.y} ${view.width} ${view.height}`}
      style={{ '--scale': scale, '--enlarged': enlarged } as CSSProperties}
      role="group"
      aria-label="Map of the sky with recent events"
    >
      <path className="sky" d={outline} />
      <path className="milky-way" d={milkyWay} />
      <path className="grid" d={grid} />
      <g className="grid-labels">
        {hourLabels.map(({ text, point }) => (
          <text key={text} x={point[0] + 4} y={point[1] - 4}>
            {text}
          </text>
        ))}
        {declinationLabels.map(({ text, point }) => (
          <text key={text} x={point[0] + 4} y={point[1] - 4}>
            {text}
          </text>
        ))}
        <text x={galacticCentre[0]} y={galacticCentre[1] + 24} textAnchor="middle">
          Galactic centre
        </text>
      </g>

      {watches.map((watch) =>
        watch.ra !== null && watch.dec !== null && watch.radius !== null ? (
          <path
            key={watch.id}
            className="watch-region"
            d={path(circle(watch.ra, watch.dec, watch.radius)) ?? ''}
          />
        ) : null,
      )}

      {placed.map(({ event, x, y, region }) => (
        <g
          key={event.id}
          className={`event ${event.status === 'RETRACTED' ? 'retracted' : ''} ${
            event.id === selectedId ? 'selected' : ''
          }`}
          style={{ color: MESSENGERS[event.messenger].color }}
        >
          {region && <path className="region" d={region} />}
          <path className="marker" d={MARKERS[event.messenger]} transform={`translate(${x},${y}) scale(${scale})`} />
          <circle
            className="hit-area"
            cx={x}
            cy={y}
            r={14 * scale}
            role="button"
            tabIndex={0}
            aria-label={`${event.mission} ${eventTitle(event)}`}
            onClick={() => onSelect(event.id)}
            onKeyDown={(key) => {
              if (key.key === 'Enter' || key.key === ' ') {
                key.preventDefault()
                onSelect(event.id)
              }
            }}
            onPointerEnter={() => setHoveredId(event.id)}
            onPointerLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(event.id)}
            onBlur={() => setHoveredId(null)}
          />
        </g>
      ))}

      {labelled.map(({ event, x, y }, index) => (
        <text
          key={event.id}
          className={showNames ? 'event-label' : 'event-label single'}
          x={x + (x > middle ? -14 : 14) * scale}
          // The topmost name goes above its marker and the others below, so that neighbours do not overlap.
          y={y + (index > 0 ? 20 : -10) * scale}
          textAnchor={x > middle ? 'end' : 'start'}
        >
          {event.mission} · {eventTitle(event)}
        </text>
      ))}
      {children}
    </svg>
  )
}

export function MessengerIcon({ messenger }: { messenger: Messenger }) {
  const { color } = MESSENGERS[messenger]
  return (
    <svg className="messenger-icon" viewBox="-8 -8 16 16" aria-hidden="true">
      <path d={MARKERS[messenger]} fill={color} />
    </svg>
  )
}
