import type { Article } from '../article'

export const fastRadioBursts: Article = {
  slug: 'fast-radio-bursts',
  title: 'Fast radio bursts',
  teaser: 'Radio flashes of a few milliseconds from distant galaxies, still partly a mystery.',
  short: [
    'A fast radio burst is a flash of radio waves that lasts only a few thousandths of a second. Most come from galaxies far beyond our own, and thousands of detectable ones are thought to reach Earth every day. Most sources have been seen only once, but some flash again and again. [bailes]',
    'What causes them is not fully understood. A strong suspect is the magnetar, a neutron star with an extremely strong magnetic field. In 2020 one of them, in our own galaxy, was caught producing such a burst. [magnetar-2020]',
  ],
  detailed: [
    {
      heading: 'Found in old recordings',
      paragraphs: [
        'The first burst reached the Parkes radio telescope in Australia on 25 August 2001, and nobody noticed. Only years later did a team led by Duncan Lorimer find it in the archive, and in 2007 they published it. For a while it was unclear whether the signal was real. That changed as more were found. In 2016 astronomers discovered one that repeats, FRB 121102, and in 2017 they traced it to a dwarf galaxy far outside the Milky Way. [bailes]',
        'Since then the number has exploded, mainly thanks to the Canadian telescope CHIME. In its first year of operation it found 474 sources that flashed once and 18 that repeated. [bailes]',
      ],
    },
    {
      heading: 'What happens',
      paragraphs: [
        'On 28 April 2020 two radio telescopes, CHIME and STARE2, recorded a millisecond burst from the direction of SGR 1935+2154, a magnetar in our galaxy. At the same moment satellites saw a burst of X-rays from it. It was the first such radio burst from within the Milky Way and the first seen together with X-rays. This suggests that magnetars in other galaxies cause at least some of the bursts. [magnetar-2020]',
        'Many questions are open. Do all sources repeat if we wait long enough, or are there two different kinds? Why do some repeat in a regular rhythm of many days? [bailes]',
      ],
    },
    {
      heading: 'How we detect them',
      paragraphs: [
        'On its way to us, the burst passes through thin gas between the stars and galaxies. The gas slows low radio frequencies more than high ones, so the high ones arrive first and the flash is smeared into a falling tone. The more gas, the longer the delay, so the smearing gives a rough idea of the distance. [bailes] CHIME has no moving parts. It consists of four long half-pipes, watches about 200 square degrees at once and lets the rotation of the Earth carry the sky past. [chime-gcn]',
      ],
    },
  ],
  inSkyburst:
    'CHIME and DSA-110 report these events. They use the same orange circle as gamma-ray and X-ray events, because radio waves are also a form of light.',
  accessed: '26 December 2026',
  sources: {
    bailes: {
      authors: 'M. Bailes',
      title: 'The discovery and scientific potential of fast radio bursts',
      publisher: 'Science 378, arXiv:2211.06048',
      year: 2022,
      url: 'https://arxiv.org/abs/2211.06048',
    },
    'magnetar-2020': {
      authors: 'NASA',
      title: 'NASA Missions Help Pinpoint the Source of a Unique X-ray, Radio Burst',
      publisher: 'NASA Jet Propulsion Laboratory',
      year: 2020,
      url: 'https://www.jpl.nasa.gov/news/nasa-missions-help-pinpoint-the-source-of-a-unique-x-ray-radio-burst/',
    },
    'chime-gcn': {
      authors: 'NASA General Coordinates Network',
      title: 'Canadian Hydrogen Intensity Mapping Experiment (CHIME)',
      publisher: 'NASA Goddard Space Flight Center',
      url: 'https://gcn.nasa.gov/missions/chime',
    },
  },
}
