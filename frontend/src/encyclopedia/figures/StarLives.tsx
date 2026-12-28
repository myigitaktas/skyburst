import { Figure } from './Figure'

const ARROW = 'l-7,-4m7,4l-7,4'

export function StarLives() {
  return (
    <Figure
      description="Two paths. A light star becomes a red giant and then a white dwarf. A heavy star becomes a supergiant, explodes and leaves a neutron star or a black hole."
      caption="How light and heavy stars end. Sizes are not to scale."
    >
      <text className="figure-title" x={30} y={22}>
        Light star, like the Sun
      </text>
      <circle cx={60} cy={68} r={13} fill="#fff3dc" />
      <path className="arrow" d={`M95,68H165${ARROW}`} />
      <circle cx={225} cy={68} r={34} fill="#ff9a5c" />
      <path className="arrow" d={`M280,68H350${ARROW}`} />
      <circle cx={480} cy={68} r={5} fill="#cfdcff" />
      <text x={225} y={118} textAnchor="middle">
        red giant
      </text>
      <text x={480} y={118} textAnchor="middle">
        white dwarf
      </text>

      <text className="figure-title" x={30} y={148}>
        Heavy star, more than 8 Suns
      </text>
      <circle cx={60} cy={195} r={20} fill="#a5c0ff" />
      <path className="arrow" d={`M95,195H165${ARROW}`} />
      <circle cx={225} cy={195} r={38} fill="#ff7a42" />
      <path className="arrow" d={`M280,195H350${ARROW}`} />
      <path
        className="electromagnetic"
        d="M400,163l7,20l20,-10l-10,20l20,7l-20,7l10,20l-20,-10l-7,20l-7,-20l-20,10l10,-20l-20,-7l20,-7l-10,-20l20,10Z"
      />
      <path className="arrow" d={`M446,192L505,176${'l-8,-2m8,2l-6,6'}`} />
      <path className="arrow" d={`M446,208L505,224${'l-6,-6m6,6l-8,2'}`} />
      <circle cx={525} cy={172} r={4} fill="#cfdcff" />
      <circle cx={525} cy={228} r={6} fill="#000" stroke="var(--electromagnetic)" strokeWidth={2} />
      <text x={540} y={176}>
        neutron star
      </text>
      <text x={540} y={232}>
        black hole
      </text>
      <text x={400} y={246} textAnchor="middle">
        supernova
      </text>
    </Figure>
  )
}
