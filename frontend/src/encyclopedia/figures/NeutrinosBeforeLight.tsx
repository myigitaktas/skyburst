import { Figure } from './Figure'

export function NeutrinosBeforeLight() {
  return (
    <Figure
      description="Timeline of a supernova. The core collapses, neutrinos leave within about ten seconds, and light follows hours later."
      caption="What reaches us from a supernova, and when. The time axis is not to scale."
    >
      <path className="axis" d="M40,180H610" />
      <path className="mark" d="M70,50V188" />
      <text className="figure-title" x={62} y={38}>
        Core collapses
      </text>
      <path className="neutrino" d="M74,176V80Q110,150 190,176Z" />
      <text className="figure-title" x={125} y={100}>
        Neutrinos
      </text>
      <text x={125} y={120}>
        most within about 10 s
      </text>
      <path className="electromagnetic" d="M400,176Q440,70 480,72Q540,80 606,130V176Z" />
      <text className="figure-title" x={430} y={52}>
        Light
      </text>
      <text x={70} y={208} textAnchor="middle">
        0
      </text>
      <text x={190} y={208} textAnchor="middle">
        seconds
      </text>
      <text x={400} y={208} textAnchor="middle">
        hours later
      </text>
      <path className="axis" d="M205,150H388" strokeDasharray="4 5" />
      <text x={297} y={142} textAnchor="middle">
        time to warn telescopes
      </text>
    </Figure>
  )
}
