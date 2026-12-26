import { Figure } from './Figure'

const STEPS = [
  { title: 'Observatory', lines: ['detects a signal', 'and writes a notice'] },
  { title: 'NASA GCN', lines: ['collects notices and', 'passes them on'] },
  { title: 'Skyburst', lines: ['combines notices', 'into one event'] },
  { title: 'Your browser', lines: ['draws the event', 'on the map'] },
]

export function NoticeRoute() {
  return (
    <Figure
      description="Four steps from left to right: the observatory, NASA's network GCN, Skyburst, and your browser."
      caption="The way of a notice."
    >
      {STEPS.map(({ title, lines }, index) => (
        <g key={title} transform={`translate(${12 + index * 158},70)`}>
          <rect className="box" width={136} height={104} rx={8} />
          <text className="figure-title" x={68} y={32} textAnchor="middle">
            {title}
          </text>
          {lines.map((text, row) => (
            <text key={text} x={68} y={60 + row * 18} textAnchor="middle" className="small">
              {text}
            </text>
          ))}
          {index > 0 && <path className="arrow" d="M-19,52h14m-6,-5l6,5l-6,5" />}
        </g>
      ))}
    </Figure>
  )
}
