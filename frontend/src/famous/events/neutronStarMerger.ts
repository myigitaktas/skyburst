import { report, type FamousEvent } from '../famousEvent'

const wave = report({
  mission: 'LIGO/Virgo',
  externalId: 'GW170817',
  messenger: 'GRAVITATIONAL_WAVE',
  triggerTime: '2017-08-17T12:41:04Z',
})
const burst = report({
  mission: 'Fermi',
  externalId: 'GRB 170817A',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: '2017-08-17T12:41:06Z',
})
const roughBurst = { ...burst, ra: 176.8, dec: -39.8, errorRadius: 11.6 }
const kilonova = report({
  mission: 'Swope telescope',
  externalId: 'SSS17a',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: '2017-08-17T23:33:00Z',
  ra: 197.4504,
  dec: -23.3815,
})

export const neutronStarMerger: FamousEvent = {
  slug: 'gw170817',
  title: 'Two neutron stars collide',
  date: '17 August 2017',
  teaser: 'The first cosmic event that was both felt as a gravitational wave and seen as light.',
  meaning:
    'For the first time, astronomers followed the same event in gravitational waves and in light. It confirmed that merging neutron stars cause short gamma-ray bursts. [multimessenger]',
  steps: [
    {
      when: '12:41:04 UTC',
      title: 'Two signals, two seconds apart',
      text: 'A gravitational wave passes the Earth. About 1.7 seconds later the Fermi satellite sees a short gamma-ray burst. At this moment nobody knows where either signal came from, so the map is still empty. [multimessenger]',
      events: [wave, burst],
    },
    {
      when: 'About 1 hour later',
      title: 'A very rough direction',
      text: 'The Fermi team publishes a first position. It is uncertain by 11.6° in every direction, and that is only the radius for the most likely two thirds of cases. The real source will turn out to be 24° away. [gcn-21506]',
      events: [wave, roughBurst],
    },
    {
      when: '5 hours later',
      title: 'Three detectors narrow it down',
      text: 'LIGO and Virgo combine their data. The source should lie in an area of 31 square degrees, centred here, at a distance of about 130 million light-years. That is small enough to search galaxy by galaxy. The map shows only the centre, because the shape of the area is not a circle. [gcn-21513]',
      events: [{ ...wave, ra: 194.25, dec: -17.85 }, roughBurst],
    },
    {
      when: '11 hours later',
      title: 'Found',
      text: 'The Swope telescope in Chile photographs a new point of light in the galaxy NGC 4993. Five other teams find it independently within an hour. [multimessenger] Its exact position is sent around the world. [gcn-21529]',
      events: [{ ...wave, ra: 194.25, dec: -17.85 }, kilonova],
    },
    {
      when: 'Days and weeks later',
      title: 'The glow changes colour',
      text: 'The blue light fades within two days and turns red over the next ten. X-rays appear after about 9 days and radio waves after about 16. [multimessenger]',
      events: [kilonova],
    },
  ],
  article: 'gravitational-waves',
  closeUp: { around: [190, -28], width: 260 },
  sources: {
    multimessenger: {
      authors: 'B. P. Abbott et al.',
      title: 'Multi-messenger Observations of a Binary Neutron Star Merger',
      publisher: 'Astrophysical Journal Letters 848, L12, arXiv:1710.05833',
      year: 2017,
      url: 'https://arxiv.org/abs/1710.05833',
    },
    'gcn-21506': {
      authors: 'Fermi GBM Team',
      title: 'GCN Circular 21506',
      publisher: 'NASA General Coordinates Network',
      year: 2017,
      url: 'https://gcn.nasa.gov/circulars/21506',
    },
    'gcn-21513': {
      authors: 'LIGO Scientific Collaboration and Virgo Collaboration',
      title: 'GCN Circular 21513',
      publisher: 'NASA General Coordinates Network',
      year: 2017,
      url: 'https://gcn.nasa.gov/circulars/21513',
    },
    'gcn-21529': {
      authors: 'D. A. Coulter et al.',
      title: 'GCN Circular 21529',
      publisher: 'NASA General Coordinates Network',
      year: 2017,
      url: 'https://gcn.nasa.gov/circulars/21529',
    },
  },
}
