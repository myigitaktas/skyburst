import type { Article } from '../article'
import { nasaBlackHoleTypes } from '../sources'

export const blackHoles: Article = {
  slug: 'black-holes',
  title: 'Black holes',
  teaser: 'Places where gravity is so strong that not even light can leave.',
  short: [
    'A black hole is so much mass in so little space that nothing which comes too close can get out again, not even light. The border is called the event horizon. It is not a surface, only a line of no return. [black-holes]',
    'Black holes are not cosmic vacuum cleaners. From far away, their gravity is the same as that of any other object of the same mass. [black-holes] If the Sun were replaced by a black hole of equal mass, the Earth would keep circling it, in the dark.',
  ],
  detailed: [
    {
      heading: 'Small ones and giants',
      paragraphs: [
        'Some black holes form when a massive star collapses. New ones have from a few to hundreds of solar masses. The Milky Way may contain up to 100 million of them, but only about 50 are known or suspected. The nearest known one, Gaia BH1, is about 1,500 light-years away. [types]',
        'Supermassive black holes sit in the centres of large galaxies and have from hundreds of thousands to billions of solar masses. The one in the Milky Way, Sagittarius A*, has 4 million. [types] How they became so heavy is not yet understood.',
      ],
    },
    {
      heading: 'How to see something black',
      paragraphs: [
        'A black hole gives itself away by its surroundings. Gas that falls towards it gathers in a flat disk and becomes so hot that it shines. Some black holes also shoot out two narrow jets at almost the speed of light. [anatomy] Others are found because a star circles something invisible. [types]',
        'On 14 September 2015 the LIGO detectors caught gravitational waves for the first time. They came from two black holes of about 29 and 36 solar masses that had merged 1.3 billion years ago. [ligo] In April 2019 the Event Horizon Telescope published the first picture of a black hole, or rather of its shadow. It has 6.5 billion solar masses and lies in the galaxy M87, 55 million light-years away. [eht]',
      ],
    },
    {
      heading: 'Slow time',
      paragraphs: [
        'Gravity slows time. Close to a black hole the effect becomes extreme: seen from far away, the clock of a spaceship just above the horizon almost stands still. The crew would notice nothing unusual about its own clock. This follows from the general theory of relativity, which also says that all matter ends in a point of infinite density in the centre. Whether such a point really exists is unknown. [anatomy]',
      ],
    },
  ],
  inSkyburst:
    'Most gravitational waves come from merging black holes, and long gamma-ray bursts probably mark the birth of one. In the star simulator you can turn a star of 25 or more Suns into a black hole and fly close to it to see time slow down.',
  simulator: true,
  accessed: '28 December 2026',
  sources: {
    'black-holes': {
      authors: 'NASA',
      title: 'Black Holes',
      publisher: 'NASA Science',
      year: 2026,
      url: 'https://science.nasa.gov/universe/black-holes/',
    },
    types: nasaBlackHoleTypes,
    anatomy: {
      authors: 'NASA',
      title: 'Black Holes: Anatomy',
      publisher: 'NASA Science',
      year: 2026,
      url: 'https://science.nasa.gov/universe/black-holes/anatomy/',
    },
    ligo: {
      authors: 'LIGO Laboratory',
      title: 'Gravitational Waves Detected 100 Years After Einstein’s Prediction',
      publisher: 'Caltech and MIT',
      year: 2016,
      url: 'https://www.ligo.caltech.edu/page/press-release-gw150914',
    },
    eht: {
      authors: 'European Southern Observatory',
      title: 'Astronomers Capture First Image of a Black Hole',
      publisher: 'ESO',
      year: 2019,
      url: 'https://www.eso.org/public/news/eso1907/',
    },
  },
}
