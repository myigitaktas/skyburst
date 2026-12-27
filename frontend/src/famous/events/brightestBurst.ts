import { report, type FamousEvent } from '../famousEvent'

const unlocated = report({
  mission: 'Fermi',
  externalId: 'GRB 221009A',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: '2022-10-09T13:16:59Z',
})
const afterglow = report({
  mission: 'Swift',
  externalId: 'GRB 221009A',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: '2022-10-09T14:10:17Z',
  ra: 288.2645,
  dec: 19.7735,
})

// The published 1° covers only the statistical error. For most bursts the total error is up to 3.7°.
const roughBurst = { ...unlocated, ra: 290.4, dec: 22.3, errorRadius: 3.7, containment: 0.9 }

export const brightestBurst: FamousEvent = {
  slug: 'grb-221009a',
  title: 'The brightest burst of all time',
  date: '9 October 2022',
  teaser: 'A gamma-ray burst so bright that it blinded the satellites that were built to see it.',
  meaning:
    'It was about 70 times brighter than any burst seen before. A comparison with 7,000 others suggests that one like this reaches us only once in 10,000 years. [nasa-boat]',
  steps: [
    {
      when: '13:16:59 UTC',
      title: 'Fermi raises the alarm',
      text: 'The burst is so strong that it overwhelms most gamma-ray instruments in space. [nasa-boat] Fermi sends its first notice, but a problem on the ground stops the following ones, which would have contained the position. [fermi-2023]',
      events: [unlocated],
    },
    {
      when: '53 minutes later',
      title: 'Swift finds the glow',
      text: 'Until now the Earth was in the way, and then the Swift satellite was crossing a zone of strong radiation where it cannot observe. When it finally can, the afterglow is still bright enough to trigger it. The position is exact to less than an arcsecond. [fermi-2023]',
      events: [afterglow],
    },
    {
      when: 'About 8 hours later',
      title: 'Two reports, one event',
      text: 'The Fermi team publishes its own position from the first burst. It is rough, but close to the source that Swift found. [gcn-32636] Both satellites have seen the same explosion.',
      events: [roughBurst, afterglow],
    },
    {
      when: 'Later',
      title: 'How far away it was',
      text: 'The light had travelled for about 1.9 billion years. As with other long bursts, astronomers think that the core of a massive star collapsed into a black hole. [nasa-boat]',
      events: [afterglow],
    },
  ],
  article: 'gamma-ray-bursts',
  closeUp: { around: [289.3, 21], width: 90 },
  sources: {
    'nasa-boat': {
      authors: 'F. Reddy',
      title: 'NASA Missions Study What May Be a 1-In-10,000-Year Gamma-ray Burst',
      publisher: 'NASA Goddard Space Flight Center',
      year: 2023,
      url: 'https://www.nasa.gov/universe/nasa-missions-study-what-may-be-a-1-in-10000-year-gamma-ray-burst',
    },
    'fermi-2023': {
      authors: 'S. Lesage et al.',
      title: 'Fermi-GBM Discovery of GRB 221009A: An Extraordinarily Bright GRB from Onset to Afterglow',
      publisher: 'arXiv:2303.14172',
      year: 2023,
      url: 'https://arxiv.org/abs/2303.14172',
    },
    'gcn-32636': {
      authors: 'P. Veres et al.',
      title: 'GCN Circular 32636',
      publisher: 'NASA General Coordinates Network',
      year: 2022,
      url: 'https://gcn.nasa.gov/circulars/32636',
    },
  },
}
