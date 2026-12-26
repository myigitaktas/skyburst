import { Figure, line, range } from './Figure'

const HIGHEST = 800
const LOWEST = 400

const y = (frequency: number) => 35 + ((HIGHEST - frequency) / (HIGHEST - LOWEST)) * 155
/** The delay grows with the inverse square of the frequency. */
const x = (frequency: number) => 140 + ((HIGHEST / frequency) ** 2 - 1) * 140

export function Dispersion() {
  return (
    <Figure
      description="A curve in a chart of radio frequency against arrival time. High frequencies arrive first, low frequencies later."
      caption="The same flash arrives later at lower radio frequencies."
    >
      <path className="axis" d="M110,25V200H610" />
      {[800, 600, 400].map((frequency) => (
        <text key={frequency} x={102} y={y(frequency) + 4} textAnchor="end">
          {frequency} MHz
        </text>
      ))}
      <path
        className="curve electromagnetic wide"
        d={line(range(HIGHEST, LOWEST, 80).map((frequency) => [x(frequency), y(frequency)]))}
      />
      <text x={x(HIGHEST) + 14} y={y(HIGHEST) + 6}>
        arrives first
      </text>
      <text x={x(LOWEST)} y={y(LOWEST) - 16} textAnchor="middle">
        arrives last
      </text>
      <text x={610} y={222} textAnchor="end">
        arrival time
      </text>
    </Figure>
  )
}
