import { Figure } from './Figure'

/** Radius of the event horizon in the drawing. All other distances follow from it. */
const HORIZON = 34
const X = 180
const Y = 125

const LINES = [
  { radius: 3, y: 40, title: 'Closest stable orbit', text: 'Further in, nothing can circle for long.' },
  { radius: 1.5, y: 110, title: 'Light can circle here', text: 'Its path is bent into a ring.' },
  { radius: 1, y: 180, title: 'Event horizon', text: 'From here nothing returns, not even light.' },
]

export function AroundABlackHole() {
  return (
    <Figure
      description="Three circles around a black hole: the event horizon, a ring at 1.5 times its radius where light can circle, and the closest stable orbit at three times its radius."
      caption="The surroundings of a black hole that does not rotate, to scale."
    >
      <circle className="mark" cx={X} cy={Y} r={3 * HORIZON} />
      <circle className="mark" cx={X} cy={Y} r={1.5 * HORIZON} strokeDasharray="4 5" />
      <circle cx={X} cy={Y} r={HORIZON} fill="#000" stroke="var(--electromagnetic)" strokeWidth={2.5} />
      {LINES.map(({ radius, y, title, text }) => {
        const height = Math.max(-0.75, Math.min(0.75, (y - Y) / (radius * HORIZON)))
        return (
          <g key={title}>
            <path
              className="axis"
              d={`M${X + radius * HORIZON * Math.sqrt(1 - height ** 2)},${Y + radius * HORIZON * height}L325,${y}H340`}
            />
            <text className="figure-title" x={348} y={y + 1}>
              {title}
            </text>
            <text x={348} y={y + 20}>
              {text}
            </text>
          </g>
        )
      })}
    </Figure>
  )
}
