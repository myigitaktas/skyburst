import { Figure, range } from './Figure'

const columns = range(0, 9, 9)
const rows = range(0, 7, 7)

/** Light received by a sensor, falling with the distance from where it was made. */
const fromTrack = (x: number, y: number) => 1 / (1 + 2.5 * Math.abs(y - (1.2 + 0.55 * x)) ** 1.6)
const fromCascade = (x: number, y: number) => 1 / (1 + 0.5 * Math.hypot(x - 4.5, y - 3.5) ** 2.4)

export function LightInIce() {
  return (
    <Figure
      description="Two grids of light sensors. In the first, the sensors along a straight line light up. In the second, a round group in the middle lights up."
      caption="Sensors in the ice. Larger green dots received more light."
    >
      {[
        { left: 40, title: 'Track: the direction is clear', light: fromTrack },
        { left: 360, title: 'Cascade: the direction is vague', light: fromCascade },
      ].map(({ left, title, light }) => (
        <g key={title}>
          <text className="figure-title" x={left - 10} y={24}>
            {title}
          </text>
          {columns.flatMap((x) =>
            rows.map((y) => {
              const received = light(x, y)
              const lit = received > 0.18
              return (
                <circle
                  key={`${x}-${y}`}
                  className={lit ? 'neutrino' : 'unlit'}
                  cx={left + x * 26}
                  cy={52 + y * 26}
                  r={lit ? 2.5 + received * 8 : 2}
                />
              )
            }),
          )}
        </g>
      ))}
    </Figure>
  )
}
