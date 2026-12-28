import type { Source } from '../citations/citations'

/** What the simulation is based on and where it guesses. */
export const explanation = [
  'The star. Its life span and the size of a giant follow formulas that were fitted to detailed star models. [hurley] The smallest stars live for trillions of years and never become giants. [laughlin] The mass of a white dwarf comes from measurements in star clusters. [cummings] Brightness and size between these points are smoothed, so all numbers are approximate, most of all for the heaviest stars.',
  'The end. Stars from about 8 Suns explode. The simulator turns stars from 25 Suns into black holes. In reality there is no such sharp line, and some heavy stars explode while lighter ones collapse. [sukhbold] A star of about 25 Suns may even have disappeared without a supernova. [adams]',
  'Swallowed planets. A dying star loses mass, so its planets move outwards. At the same time, tides pull close planets in. The strength of the tides is set so that a planet needs 1.15 times the distance of the Earth to escape our Sun. [schroeder] They act further out on heavy planets. [villaver]',
  'Explosions. If a star suddenly loses more than half of its mass, its planets fly away. This follows from the laws of motion. A planet counts as destroyed if the explosion hits it with more energy than its own gravity can hold together. The push that many neutron stars get at birth is left out.',
  'Temperature and water. The green zone, in which water can be liquid, comes from climate models. [kopparapu] Inside it, planets with air are assumed to keep a mild climate. Closer in, the oceans boil. The warming by the air is only a rough value.',
  'Air. In the Solar System, a simple rule separates planets with air from those without: the stronger the starlight, the higher the speed that gas needs to escape. Small stars are harsher, because more of their light is X-rays and ultraviolet. [zahnle] The magnetic field helps a little here, but this is a guess. It is disputed whether such a field protects the air at all. [gunell]',
  'Clocks. They follow the theory of relativity for objects that do not rotate, and are compared with a clock that circles the Sun where the Earth does. Planets do not pull at each other here, and moons are left out.',
]

const arxiv = (id: string) => ({ publisher: `arXiv:${id}`, url: `https://arxiv.org/abs/${id}` })

export const sources: Record<string, Source> = {
  hurley: {
    authors: 'J. R. Hurley, O. R. Pols and C. A. Tout',
    title: 'Comprehensive analytic formulae for stellar evolution as a function of mass and metallicity',
    year: 2000,
    ...arxiv('astro-ph/0001295'),
  },
  laughlin: {
    authors: 'G. Laughlin, P. Bodenheimer and F. C. Adams',
    title: 'The End of the Main Sequence',
    publisher: 'The Astrophysical Journal 482, 420',
    year: 1997,
    url: 'https://doi.org/10.1086/304125',
  },
  cummings: {
    authors: 'J. D. Cummings et al.',
    title: 'The White Dwarf Initial-Final Mass Relation for Progenitor Stars from 0.85 to 7.5 Solar Masses',
    year: 2018,
    ...arxiv('1809.01673'),
  },
  sukhbold: {
    authors: 'T. Sukhbold et al.',
    title: 'Core-Collapse Supernovae from 9 to 120 Solar Masses Based on Neutrino-powered Explosions',
    year: 2016,
    ...arxiv('1510.04643'),
  },
  adams: {
    authors: 'S. M. Adams et al.',
    title: 'The search for failed supernovae with the Large Binocular Telescope: confirmation of a disappearing star',
    year: 2017,
    ...arxiv('1609.01283'),
  },
  schroeder: {
    authors: 'K.-P. Schröder and R. C. Smith',
    title: 'Distant future of the Sun and Earth revisited',
    year: 2008,
    ...arxiv('0801.4031'),
  },
  villaver: {
    authors: 'E. Villaver et al.',
    title: 'Hot Jupiters and Cool Stars',
    year: 2014,
    ...arxiv('1407.7879'),
  },
  kopparapu: {
    authors: 'R. K. Kopparapu et al.',
    title: 'Habitable Zones Around Main-Sequence Stars: Dependence on Planetary Mass',
    year: 2014,
    ...arxiv('1404.5292'),
  },
  zahnle: {
    authors: 'K. J. Zahnle and D. C. Catling',
    title: 'The Cosmic Shoreline',
    year: 2017,
    ...arxiv('1702.03386'),
  },
  gunell: {
    authors: 'H. Gunell et al.',
    title: 'Why an intrinsic magnetic field does not protect a planet against atmospheric escape',
    publisher: 'Astronomy & Astrophysics 614, L3',
    year: 2018,
    url: 'https://www.aanda.org/articles/aa/abs/2018/06/aa32934-18/aa32934-18.html',
  },
}
