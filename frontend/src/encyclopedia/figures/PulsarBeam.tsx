import { Figure, line, range } from './Figure'

const BASE = 170
/** Narrow peaks at equal distances. */
const brightness = (time: number) => Math.exp(-(((time % 1) - 0.5) ** 2) / 0.0012)

export function PulsarBeam() {
  return (
    <Figure
      description="A small star with two opposite beams that are tilted against its axis of rotation. Next to it, a curve of brightness with short peaks at equal intervals."
      caption="Each time a beam sweeps over the Earth, a pulse arrives."
    >
      <g transform="translate(140 125)">
        <g transform="rotate(35)">
          <path className="electromagnetic" d="M0,0L-20,-108H20ZM0,0L-20,108H20Z" opacity={0.55} />
        </g>
        <path className="arrow" d="M0,-95V95" strokeDasharray="4 5" />
        <path className="arrow" d="M-18,-86A20,7,0,1,0,16,-88l-8,-2m8,2l-3,7" />
        <circle r={14} fill="#cfdcff" />
      </g>
      <text x={10} y={56}>
        axis of rotation
      </text>
      <text x={222} y={72}>
        beam
      </text>
      <text className="figure-title" x={320} y={50}>
        What we receive
      </text>
      <path className="axis" d={`M320,${BASE}H610`} />
      <path
        className="curve electromagnetic"
        d={line(range(0, 4, 800).map((time) => [320 + time * 72, BASE - 85 * brightness(time)]))}
      />
      <path className="mark" d={`M428,${BASE + 10}v8h72v-8`} />
      <text x={464} y={BASE + 36} textAnchor="middle">
        one rotation
      </text>
    </Figure>
  )
}
