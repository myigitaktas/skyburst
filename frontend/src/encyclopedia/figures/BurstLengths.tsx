import { Figure, line, range } from './Figure'

const BASE = 205
const HEIGHT = 150

/** Pulses rise quickly and fade slowly, which is typical for these bursts. */
const pulse = (time: number, start: number, rise: number, decay: number) =>
  time < start ? 0 : Math.exp(2 * Math.sqrt(rise / decay) - rise / (time - start + 1e-6) - (time - start) / decay)

const shortBurst = (time: number) => pulse(time, 5, 0.02, 0.4)
const longBurst = (time: number) =>
  0.7 * pulse(time, 4, 1, 3) + 0.85 * pulse(time, 11, 2, 4) + 0.5 * pulse(time, 24, 1, 3)

const curve = (left: number, brightness: (time: number) => number) =>
  line(range(0, 40, 800).map((time) => [left + time * 6.5, BASE - HEIGHT * Math.min(1, brightness(time))]))

export function BurstLengths() {
  return (
    <Figure
      description="Two curves of brightness over time. The short burst is a single narrow spike. The long burst has several broad peaks over about 30 seconds."
      caption="A short and a long gamma-ray burst on the same time scale."
    >
      {[
        { left: 30, title: 'Short burst', brightness: shortBurst },
        { left: 350, title: 'Long burst', brightness: longBurst },
      ].map(({ left, title, brightness }) => (
        <g key={title}>
          <text className="figure-title" x={left} y={24}>
            {title}
          </text>
          <path className="axis" d={`M${left},${BASE}h260`} />
          <path className="curve electromagnetic" d={curve(left, brightness)} />
          {[0, 20, 40].map((second) => (
            <text key={second} x={left + second * 6.5} y={BASE + 20} textAnchor={second ? 'middle' : 'start'}>
              {second} s
            </text>
          ))}
        </g>
      ))}
    </Figure>
  )
}
