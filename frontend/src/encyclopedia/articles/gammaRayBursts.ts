import type { Article } from '../article'
import { firstLight, gcnHistory, grbFiftyYears } from '../sources'

export const gammaRayBursts: Article = {
  slug: 'gamma-ray-bursts',
  title: 'Gamma-ray bursts',
  teaser: 'Flashes of the most energetic light, from dying stars and colliding neutron stars.',
  short: [
    'A gamma-ray burst is a sudden flash of gamma rays, the most energetic form of light. It lasts from a few milliseconds to several minutes. Satellites catch about one a day, coming from any direction. All of them are far away: the closest one known was more than 100 million light-years from Earth. [nasa-50]',
    'Astronomers connect the long flashes to massive stars that collapse at the end of their lives, and the short ones to two neutron stars that spiral into each other. Either way, material shoots out in a narrow jet at almost the speed of light. We notice the burst only when that jet happens to point roughly at us. [nasa-50]',
  ],
  detailed: [
    {
      heading: 'An accidental discovery',
      paragraphs: [
        'The first burst was recorded on 2 July 1967 by satellites that were not built for astronomy at all. [grb-history] The United States had launched the Vela satellites to check that nobody tested nuclear weapons in space. In 1973, Ray Klebesadel, Ian Strong and Roy Olson of Los Alamos described 16 flashes in the Vela data that came neither from Earth nor from the Sun. [nasa-50]',
        'For two decades nobody knew how far away the bursts were, and theorists suggested about a hundred explanations. An instrument called BATSE, launched in 1991, saw 2,704 bursts spread evenly over the sky, which pointed to sources far outside the Milky Way. It also showed that bursts form two groups, shorter and longer than about two seconds. [nasa-50] In February 1997 the BeppoSAX satellite found the first X-ray afterglow of a burst. [grb-history] Such positions made it possible to measure the first distances. [nasa-50]',
      ],
    },
    {
      heading: 'What happens',
      paragraphs: [
        'A long burst is thought to begin when the core of a massive star collapses into a black hole and drives two jets out through the star. Some long bursts were followed by a supernova at the same place, which supports this picture. Short bursts are linked to mergers of neutron stars. After the flash, the jet runs into the gas around it and glows in X-rays, visible light and radio waves for hours to months. This is the afterglow. [nasa-50]',
        'The link between short bursts and mergers was confirmed on 17 August 2017. The Fermi satellite saw a short burst from the same event that gravitational-wave detectors had just registered, two neutron stars merging 130 million light-years away. [first-light]',
      ],
    },
    {
      heading: 'How we detect them',
      paragraphs: [
        'The atmosphere absorbs gamma rays, so the detectors have to be in space. Gamma rays also cannot be focused the way visible light can, which makes it hard to tell where they came from. [nasa-50] That is why the first position is often rough and later ones are much better. Speed matters, because the afterglow fades quickly. Swift can turn towards a burst within about a minute. [nasa-50] In 1999 an automatic message steered a telescope on the ground to a burst just 22 seconds after it had started. [gcn-history]',
      ],
    },
  ],
  inSkyburst:
    'Fermi and Swift report these events. Watch the shaded circle of a Fermi event: it usually starts large or is missing, and shrinks with each new notice.',
  accessed: '26 December 2026',
  sources: {
    'nasa-50': grbFiftyYears,
    'grb-history': {
      authors: "Imagine the Universe!",
      title: 'Gamma-Ray Bursts: A Brief History',
      publisher: 'NASA Goddard Space Flight Center',
      url: 'https://imagine.gsfc.nasa.gov/science/objects/GRB_history.pdf',
    },
    'first-light': firstLight,
    'gcn-history': gcnHistory,
  },
}
