import blackHoles from './black-holes.jpg'
import fastRadioBursts from './fast-radio-bursts.jpg'
import fromDetectorToMap from './from-detector-to-map.jpg'
import gammaRayBursts from './gamma-ray-bursts.jpg'
import gravitationalWaves from './gravitational-waves.jpg'
import highEnergyNeutrinos from './high-energy-neutrinos.jpg'
import neutronStars from './neutron-stars.jpg'
import redDwarfs from './red-dwarfs.jpg'
import stars from './stars.jpg'
import supernovaNeutrinos from './supernova-neutrinos.jpg'
import xrayTransients from './x-ray-transients.jpg'

export interface Picture {
  file: string
  /** Describes the picture for people who cannot see it. */
  description: string
  caption: string
  credit: string
  /** Where the original is published. */
  page: string
}

const original = (id: string) => `https://images.nasa.gov/details/${id}`

/** The picture that belongs to each article, by the article's slug. All of them are 1200 by 800 pixels. */
export const pictures: Record<string, Picture> = {
  'gamma-ray-bursts': {
    file: gammaRayBursts,
    description: 'A satellite wrapped in silver and gold foil, with a technician in protective clothing next to it.',
    caption: 'The Swift satellite in October 2004, shortly before its launch. It was built to study gamma-ray bursts.',
    credit: 'NASA',
    page: original('KSC-04pd2111'),
  },
  'gravitational-waves': {
    file: gravitationalWaves,
    description: 'Two glowing spheres touch each other and trail a stream of hot matter.',
    caption: 'Two neutron stars merging, calculated by a supercomputer. The colours show the density of the matter.',
    credit: "NASA's Goddard Space Flight Center",
    page: original('GSFC_20171208_Archive_e001099'),
  },
  'high-energy-neutrinos': {
    file: highEnergyNeutrinos,
    description: 'A swirling disk of matter with a bright beam shooting out of its centre.',
    caption:
      "A blazar in an artist's view: a galaxy whose central black hole sends a jet towards Earth. One of them is a likely source of neutrinos.",
    credit: 'NASA/JPL-Caltech/GSFC',
    page: original('PIA20912'),
  },
  'supernova-neutrinos': {
    file: supernovaNeutrinos,
    description: 'A ring of glowing gas with bright spots like pearls, and a faint cloud in the middle.',
    caption:
      'What supernova 1987A left behind, seen by the Hubble Space Telescope in 2003. The ring lights up where the shock wave hits it.',
    credit: 'NASA and R. Kirshner (Harvard-Smithsonian Center for Astrophysics)',
    page: original('0400393'),
  },
  'fast-radio-bursts': {
    file: fastRadioBursts,
    description: 'A small bright sphere surrounded by curved field lines, throwing out a plume of blue matter.',
    caption: "A magnetar losing matter, in an artist's view. It shows SGR 1935+2154, a source of fast radio bursts in our galaxy.",
    credit: 'NASA/JPL-Caltech',
    page: original('PIA26274'),
  },
  'x-ray-transients': {
    file: xrayTransients,
    description: 'A black hole in a glowing red disk, fed by a long curved stream of gas.',
    caption:
      "One of many possible causes, in an artist's view: a black hole has torn a star apart, and the hot gas forms a disk around it.",
    credit: 'NASA/JPL-Caltech',
    page: original('PIA25440'),
  },
  stars: {
    file: stars,
    description: 'Hundreds of bright white, blue and orange stars in front of bluish and brown clouds of gas.',
    caption: 'The star cluster Trumpler 14, seen by the Hubble Space Telescope. It contains some of the brightest stars of the Milky Way.',
    credit: 'NASA/STScI',
    page: original('PIA20468'),
  },
  'red-dwarfs': {
    file: redDwarfs,
    description: 'A red star with dark spots and glowing arcs, and a small planet that loses a trail of gas.',
    caption: "A restless red dwarf and an invented planet, in an artist's view. Flares can strip away the air of such a planet.",
    credit: 'NASA/ESA/STScI/G. Bacon',
    page: original('PIA21473'),
  },
  'neutron-stars': {
    file: neutronStars,
    description: 'Blue and orange wisps of gas around two bright stars near the centre.',
    caption:
      'The centre of the Crab Nebula, seen by the Hubble Space Telescope. The right one of the two bright stars in the middle is a neutron star that spins 30 times a second.',
    credit: 'NASA and ESA, acknowledgment: J. Hester (ASU) and M. Weisskopf (NASA/MSFC)',
    page: original('GSFC_20171208_Archive_e000273'),
  },
  'black-holes': {
    file: blackHoles,
    description: 'A small dark hole in a bright disk of gas, with a long violet jet and a large orange star behind it.',
    caption: "A black hole with a disk of hot gas and a jet, in an artist's view.",
    credit: 'NASA/JPL-Caltech',
    page: original('PIA22085'),
  },
  'from-detector-to-map': {
    file: fromDetectorToMap,
    description: 'A large satellite above the Earth, held by a robotic arm.',
    caption:
      'The Compton Gamma Ray Observatory leaves the Space Shuttle Atlantis in April 1991. The alert network began with its data.',
    credit: 'NASA',
    page: original('0003356'),
  },
}
