import type { Article } from '../article'
import { firstLight, lvkMission } from '../sources'

export const gravitationalWaves: Article = {
  slug: 'gravitational-waves',
  title: 'Gravitational waves',
  teaser: 'Ripples in space itself, sent out when black holes or neutron stars collide.',
  short: [
    'When very heavy objects circle each other and collide, they shake space itself. The ripples travel outwards at the speed of light and slightly stretch and squeeze everything they pass through, including us. Some of the strongest ones come from colliding black holes and neutron stars. [ligo-what]',
    'By the time they reach Earth they are unimaginably small. The first wave ever measured changed the detector by a distance 10,000 times smaller than an atomic nucleus. [ligo-what] They tell us about events that may give off no light at all.',
  ],
  detailed: [
    {
      heading: 'A hundred years from idea to proof',
      paragraphs: [
        'Albert Einstein predicted gravitational waves in 1916 as a consequence of his general theory of relativity. The first evidence was indirect. In 1974 Russell Hulse and Joseph Taylor discovered two dense stars orbiting each other, and later measurements showed that their orbit shrinks exactly as fast as it should if the pair loses energy through gravitational waves. [ligo-what]',
        'On 14 September 2015 the two LIGO detectors in the United States measured a wave directly for the first time. It came from two black holes of about 36 and 29 solar masses, more than a billion light-years away. They merged into one of about 62. The missing three solar masses had turned into gravitational waves, most of it within a fraction of a second. [ligo-gw150914]',
      ],
    },
    {
      heading: 'What happens',
      paragraphs: [
        'Two compact objects that orbit each other lose energy and come closer, so they circle faster and faster. The wave becomes quicker and stronger until the objects touch, and then it stops. This rising signal is called a chirp. For the 2015 event, the frequency climbed from about 35 to 150 hertz in 0.2 seconds. [ligo-gw150914]',
        'If neutron stars are involved, there can be light as well. On 17 August 2017 a wave from two merging neutron stars arrived together with a gamma-ray burst. Telescopes then found the glowing debris in a galaxy 130 million light-years away. Such mergers may be where much of the gold and platinum in the universe was made. [first-light]',
      ],
    },
    {
      heading: 'How we detect them',
      paragraphs: [
        'Each LIGO detector splits a laser beam and sends it down two arms, each four kilometres long and at a right angle to the other. The light bounces back and forth about 300 times. If a wave passes, one arm becomes a tiny bit longer than the other, and the returning beams no longer match perfectly. [ligo-ifo] LIGO works together with Virgo in Italy and KAGRA in Japan. [lvk-gcn] KAGRA is built 200 metres underground, where the ground is quieter, and cools its sapphire mirrors to 20 kelvin. [kagra] A single detector can barely tell the direction. Comparing the arrival times at several sites narrows it down to a region on the sky.',
      ],
    },
  ],
  inSkyburst:
    'These events are blue diamonds in the list, but they are not on the map. Their location is published as a detailed probability map that Skyburst does not evaluate yet.',
  accessed: '26 December 2026',
  sources: {
    'ligo-what': {
      authors: 'LIGO Laboratory',
      title: 'What are Gravitational Waves?',
      publisher: 'Caltech',
      url: 'https://www.ligo.caltech.edu/page/what-are-gw',
    },
    'ligo-gw150914': {
      authors: 'LIGO Scientific Collaboration and Virgo Collaboration',
      title: 'Observation of gravitational waves from a binary black hole merger',
      publisher: 'LIGO Scientific Collaboration',
      year: 2016,
      url: 'https://ligo.org/science-summaries/GW150914/',
    },
    'first-light': firstLight,
    'ligo-ifo': {
      authors: 'LIGO Laboratory',
      title: "LIGO's Interferometer",
      publisher: 'Caltech',
      url: 'https://www.ligo.caltech.edu/page/ligos-ifo',
    },
    'lvk-gcn': lvkMission,
    kagra: {
      authors: 'Institute for Cosmic Ray Research',
      title: 'KAGRA Observatory',
      publisher: 'University of Tokyo',
      url: 'https://www.icrr.u-tokyo.ac.jp/en/facility/4219/',
    },
  },
}
