import { Figure, line, range } from './Figure'

const MIDDLE = 115
const MERGER = 0.2

/** Follows the frequency law of two bodies spiralling together, from 35 hertz up to the merger. */
function strain(time: number): number {
  const remaining = MERGER - time + 0.0035
  const phase = -2 * Math.PI * 35 * (8 / 5) * MERGER * (remaining / MERGER) ** (5 / 8)
  const amplitude = 0.3 * (remaining / MERGER) ** (-1 / 4)
  return amplitude * Math.cos(phase)
}

/** After the merger the new object settles within a few milliseconds. */
const signal = (time: number) =>
  time <= MERGER
    ? strain(time)
    : strain(MERGER) * Math.exp((MERGER - time) / 0.004) * Math.cos(2 * Math.PI * 250 * (time - MERGER))

const x = (time: number) => 40 + time * 2300

export function Chirp() {
  return (
    <Figure
      description="A wave whose oscillations become faster and stronger until they suddenly end."
      caption="A chirp: the two objects circle faster and faster until they merge."
    >
      <path className="axis" d={`M40,${MIDDLE}H600`} />
      <path className="curve gravitational-wave" d={line(range(0, 0.243, 1200).map((time) => [x(time), MIDDLE - 95 * signal(time)]))} />
      <text x={40} y={225}>
        circling
      </text>
      <text x={x(MERGER)} y={225} textAnchor="middle">
        merger
      </text>
      <path className="mark" d={`M${x(MERGER)},205V200`} />
      <text x={x(0.1)} y={225} textAnchor="middle">
        about 0.2 seconds
      </text>
    </Figure>
  )
}
