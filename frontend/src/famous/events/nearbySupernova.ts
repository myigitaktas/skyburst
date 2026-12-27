import { report, type FamousEvent } from '../famousEvent'

const neutrinos = report({
  mission: 'Kamiokande-II, IMB and Baksan',
  externalId: 'SN 1987A',
  messenger: 'NEUTRINO',
  triggerTime: '1987-02-23T07:35:41Z',
})
const supernova = report({
  mission: 'Telescopes',
  externalId: 'SN 1987A',
  messenger: 'ELECTROMAGNETIC',
  triggerTime: '1987-02-23T10:39:00Z',
  ra: 83.867,
  dec: -69.27,
})

export const nearbySupernova: FamousEvent = {
  slug: 'sn-1987a',
  title: 'The supernova next door',
  date: '23 February 1987',
  teaser: 'Two dozen neutrinos announced the closest supernova in almost 400 years, hours before its light.',
  meaning:
    'It is still the only supernova whose neutrinos have been detected. [sk-physics] The early warning systems that Skyburst listens to exist because the next one can come at any time.',
  steps: [
    {
      when: '07:35:41 UTC',
      title: 'Neutrinos arrive',
      text: 'Detectors in Japan, the United States and the Soviet Union register a few neutrinos within seconds of each other. The Japanese Kamiokande-II counts 11. Nobody notices at the time, because there is no alert system yet. The signals are found in the recordings later. [raffelt]',
      events: [neutrinos],
    },
    {
      when: '3 hours later',
      title: 'The star becomes brighter',
      text: 'Photographic plates taken at 10:39 UTC show a star in the Large Magellanic Cloud that is much brighter than before. This, too, is discovered only afterwards. [raffelt]',
      events: [neutrinos, supernova],
    },
    {
      when: 'The next night',
      title: 'Someone sees it',
      text: 'On 24 February the supernova is discovered by eye. [raffelt] In Chile it is Ian Shelton and Oscar Duhalde at the Las Campanas observatory, and in New Zealand the amateur astronomer Albert Jones. [aavso]',
      events: [supernova],
    },
    {
      when: '80 days later',
      title: 'At its brightest',
      text: 'In May the supernova reaches magnitude 2.9 and is easy to see without a telescope, [aavso] although it is about 160,000 light-years away. [raffelt]',
      events: [supernova],
    },
  ],
  article: 'supernova-neutrinos',
  closeUp: { around: [83.867, -62], width: 260 },
  sources: {
    raffelt: {
      authors: 'G. G. Raffelt, H.-T. Janka and D. F. G. Fiorillo',
      title: 'Neutrinos from core-collapse supernovae',
      publisher: 'arXiv:2509.16306',
      year: 2025,
      url: 'https://arxiv.org/abs/2509.16306',
    },
    'sk-physics': {
      authors: 'Super-Kamiokande Collaboration',
      title: 'Physics',
      publisher: 'Institute for Cosmic Ray Research, University of Tokyo',
      url: 'https://www-sk.icrr.u-tokyo.ac.jp/en/sk/about/research/',
    },
    aavso: {
      authors: 'K. Davis',
      title: 'Supernova 1987A',
      publisher: 'American Association of Variable Star Observers',
      url: 'https://archive.aavso.org/vsots_sn1987a/',
    },
  },
}
