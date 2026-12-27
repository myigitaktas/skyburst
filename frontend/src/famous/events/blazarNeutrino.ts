import { report, type FamousEvent } from '../famousEvent'

const unlocated = report({
  mission: 'IceCube',
  externalId: 'IceCube-170922A',
  messenger: 'NEUTRINO',
  triggerTime: '2017-09-22T20:54:30Z',
})
// The published region is not symmetric. The circle reaches as far as its longest side.
const neutrino = { ...unlocated, ra: 77.43, dec: 5.72, errorRadius: 1.3, containment: 0.9 }
const blazar = report({
  mission: 'Fermi',
  externalId: 'TXS 0506+056',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: '2017-09-28T00:00:00Z',
  ra: 77.36,
  dec: 5.69,
})

export const blazarNeutrino: FamousEvent = {
  slug: 'icecube-170922a',
  title: 'A neutrino leads to a distant galaxy',
  date: '22 September 2017',
  teaser: 'One particle in the Antarctic ice pointed to a galaxy whose black hole was flaring.',
  meaning:
    'It was the first strong hint at a particular galaxy as a source of high-energy neutrinos. A coincidence is unlikely, but could not be excluded completely. [icecube-2018]',
  steps: [
    {
      when: '20:54:30 UTC',
      title: 'A flash in the ice',
      text: 'IceCube at the South Pole records a neutrino with an energy of about 290 teraelectronvolts. [icecube-2018]',
      events: [unlocated],
    },
    {
      when: '43 seconds later',
      title: 'The alert goes out',
      text: 'A computer sends an automatic alert to observatories around the world, before any person has looked at the data. [icecube-2018]',
      events: [unlocated],
    },
    {
      when: 'About 4 hours later',
      title: 'A better position',
      text: 'The IceCube team has checked the event and publishes a precise direction. The uncertain area is only a few times as wide as the full Moon. [gcn-21916]',
      events: [neutrino],
    },
    {
      when: '28 September',
      title: 'A suspect',
      text: 'The Fermi team reports that a known galaxy lies only 0.1° from the best position, and that it is unusually bright in gamma rays at the moment. TXS 0506+056 is a blazar: its central black hole sends a jet towards us. [icecube-2018]',
      events: [neutrino, blazar],
    },
    {
      when: 'Until 4 October',
      title: 'More energy than ever seen there',
      text: 'The MAGIC telescopes on La Palma watch the galaxy for 13 hours and detect gamma rays of up to 400 gigaelectronvolts, the first of such high energy from this source. [icecube-2018]',
      events: [neutrino, blazar],
    },
  ],
  article: 'high-energy-neutrinos',
  closeUp: { around: [77.4, 5.7], width: 16 },
  sources: {
    'icecube-2018': {
      authors: 'IceCube Collaboration et al.',
      title: 'Multi-messenger observations of a flaring blazar coincident with high-energy neutrino IceCube-170922A',
      publisher: 'Science 361, eaat1378, arXiv:1807.08816',
      year: 2018,
      url: 'https://arxiv.org/abs/1807.08816',
    },
    'gcn-21916': {
      authors: 'C. Kopper and E. Blaufuss',
      title: 'GCN Circular 21916',
      publisher: 'NASA General Coordinates Network',
      year: 2017,
      url: 'https://gcn.nasa.gov/circulars/21916',
    },
  },
}
