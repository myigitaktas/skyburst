import type { Article } from '../article'
import { firstLight, imagineNeutronStars } from '../sources'

export const neutronStars: Article = {
  slug: 'neutron-stars',
  title: 'Neutron stars',
  teaser: 'More mass than the Sun in a ball the size of a city, left behind by an exploded star.',
  short: [
    'A neutron star is the crushed core of a massive star that has exploded. It is only about 20 kilometres across and yet weighs about half a million times as much as the Earth. A piece the size of a sugar cube would weigh about a billion tons on Earth. Nothing denser can be observed directly. [neutron-stars]',
    'Many neutron stars spin quickly and send out beams like a lighthouse. If a beam sweeps over the Earth, we see regular pulses and call the star a pulsar. [neutron-stars]',
  ],
  detailed: [
    {
      heading: 'A signal like a clock',
      paragraphs: [
        'In 1967 the doctoral student Jocelyn Bell noticed a strange signal in the data of a radio telescope in Cambridge. It pulsed every 1.3 seconds, as regularly as a clock. It was the first pulsar. [pulsars] In 1974 her supervisor Antony Hewish won the Nobel Prize in Physics for the discovery. [bell] Bell was not among the winners.',
      ],
    },
    {
      heading: 'How they form',
      paragraphs: [
        'When the core of a massive star collapses, electrons and protons are pressed together into neutrons. If the core has between about one and three solar masses, the neutrons can stop the collapse. [neutron-stars] The surface of a newborn neutron star is hotter than a million degrees. [pulsars] It has no fuel left and can only cool down.',
        'Nobody knows exactly how heavy a neutron star can become before it collapses into a black hole. One of the heaviest that has been measured reliably has 2.08 solar masses. [heaviest]',
      ],
    },
    {
      heading: 'Magnetars',
      paragraphs: [
        'The magnetic field of a neutron star is typically trillions of times as strong as that of the Earth. In a magnetar it is about a thousand times stronger still. Even a small movement of its crust can set off a violent flash of X-rays and gamma rays. The magnetar SGR 1806-20 once released more energy in a tenth of a second than the Sun does in 100,000 years. [neutron-stars]',
      ],
    },
    {
      heading: 'When two of them collide',
      paragraphs: [
        'Two neutron stars that orbit each other come closer over time, until they merge. On 17 August 2017 such a collision, 130 million light-years away, was observed in gravitational waves and in light for the first time. [first-light]',
      ],
    },
  ],
  inSkyburst:
    'Neutron stars are behind many events on the map: short gamma-ray bursts, flares of magnetars, some gravitational waves and probably many fast radio bursts. The star simulator shows what happens to planets when a neutron star is born.',
  simulator: true,
  accessed: '28 December 2026',
  sources: {
    'neutron-stars': imagineNeutronStars,
    pulsars: {
      authors: 'Imagine the Universe!',
      title: 'Neutron Stars, More Information',
      publisher: 'NASA Goddard Space Flight Center',
      year: 2017,
      url: 'https://imagine.gsfc.nasa.gov/science/objects/neutron_stars2.html',
    },
    bell: {
      authors: 'American Physical Society',
      title: 'February 1968: The Discovery of Pulsars Announced',
      publisher: 'APS News',
      year: 2006,
      url: 'https://www.aps.org/apsnews/2006/02/this-month-in-physics-history',
    },
    heaviest: {
      authors: 'E. Fonseca et al.',
      title: 'Refined Mass and Geometric Measurements of the High-Mass PSR J0740+6620',
      publisher: 'arXiv:2104.00880',
      year: 2021,
      url: 'https://arxiv.org/abs/2104.00880',
    },
    'first-light': firstLight,
  },
}
