import { stableYears } from '../../stars/starLife'
import { Figure } from './Figure'

const LEFT = 150
/** Every factor of ten in time has the same width. */
const x = (years: number) => LEFT + (Math.log10(years) - 6) * 64

const STARS = [
  { mass: 20, title: '20 Suns', color: '#a5c0ff' },
  { mass: 1, title: 'The Sun', color: '#fff3dc' },
  { mass: 0.1, title: 'Red dwarf, 0.1 Suns', color: '#ff7a42' },
]

const TICKS: [years: number, label: string][] = [
  [1e6, '1 million'],
  [1e9, '1 billion'],
  [1e12, '1 trillion years'],
]

const UNIVERSE = 1.38e10

export function LifeSpans() {
  return (
    <Figure
      description="Bars for how long stars shine steadily. A star of 20 Suns lasts some million years, the Sun about ten billion, and a small red dwarf trillions of years, far longer than the age of the universe."
      caption="How long stars shine steadily, estimated with the star simulator. Each step on the axis is ten times longer than the one before."
    >
      {STARS.map(({ mass, title, color }, row) => (
        <g key={title}>
          <text x={LEFT - 12} y={57 + row * 50} textAnchor="end">
            {title}
          </text>
          <rect x={LEFT} y={40 + row * 50} width={x(stableYears(mass)) - LEFT} height={26} rx={3} fill={color} />
        </g>
      ))}
      <path className="axis" d={`M${LEFT},200H610`} />
      {Array.from({ length: 8 }, (_, power) => (
        <path key={power} className="mark" d={`M${x(10 ** (power + 6))},196v8`} />
      ))}
      {TICKS.map(([years, label]) => (
        <text key={label} x={x(years)} y={224} textAnchor="middle">
          {label}
        </text>
      ))}
      <path className="arrow" d={`M${x(UNIVERSE)},26V200`} strokeDasharray="4 5" />
      <text className="figure-title" x={x(UNIVERSE)} y={18} textAnchor="middle">
        age of the universe
      </text>
    </Figure>
  )
}
