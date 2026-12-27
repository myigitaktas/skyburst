import { report, type FamousEvent } from '../famousEvent'

const time = '2020-04-28T14:34:24Z'
const chime = report({
  mission: 'CHIME',
  externalId: 'FRB 200428',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: time,
  ra: 293.9,
  dec: 22.1,
  errorRadius: 1,
})
// The published region is an ellipse. The circle reaches as far as its longer axis.
const stare2 = report({
  mission: 'STARE2',
  externalId: 'ST 200428A',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: time,
  ra: 298.75,
  dec: 14,
  errorRadius: 13.6,
  containment: 0.95,
})
const magnetar = report({
  mission: 'X-ray satellites',
  externalId: 'SGR 1935+2154',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: time,
  ra: 293.7317,
  dec: 21.8965,
})

export const galacticRadioBurst: FamousEvent = {
  slug: 'frb-200428',
  title: 'A radio burst from our own galaxy',
  date: '28 April 2020',
  teaser: 'For 13 years nobody knew what makes fast radio bursts. Then one went off nearby.',
  meaning:
    'It suggests that magnetars, neutron stars with extreme magnetic fields, can cause fast radio bursts, probably also the ones in distant galaxies. [stare2]',
  steps: [
    {
      when: '14:34:24 UTC',
      title: 'Three antennas hear a flash',
      text: 'STARE2, a set of three antennas in the south-west of the United States, records a radio flash of a millisecond. It is about 4,000 times more energetic than any similar flash known from our galaxy. The antennas can tell the direction only roughly. [stare2]',
      events: [stare2],
    },
    {
      when: 'The same moment',
      title: 'CHIME hears it too',
      text: 'The Canadian telescope CHIME records two flashes 29 thousandths of a second apart, although the source is 22° away from the centre of its view. Its position is uncertain by about 1°. [chime]',
      events: [stare2, chime],
    },
    {
      when: 'The same second',
      title: 'An X-ray burst gives it away',
      text: 'Satellites see an X-ray burst from the magnetar SGR 1935+2154 at the same time. [stare2] It lies 0.3° from the position of CHIME. Its distance is somewhere between 21,000 and 41,000 light-years. [chime]',
      events: [stare2, chime, magnetar],
    },
  ],
  article: 'fast-radio-bursts',
  closeUp: { around: [297, 17], width: 130 },
  sources: {
    stare2: {
      authors: 'C. D. Bochenek et al.',
      title: 'A fast radio burst associated with a Galactic magnetar',
      publisher: 'Nature 587, arXiv:2005.10828',
      year: 2020,
      url: 'https://arxiv.org/abs/2005.10828',
    },
    chime: {
      authors: 'CHIME/FRB Collaboration',
      title: 'A bright millisecond-duration radio burst from a Galactic magnetar',
      publisher: 'Nature 587, arXiv:2005.10324',
      year: 2020,
      url: 'https://arxiv.org/abs/2005.10324',
    },
  },
}
