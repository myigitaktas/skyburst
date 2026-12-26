import type { Article } from '../article'

export const supernovaNeutrinos: Article = {
  slug: 'supernova-neutrinos',
  title: 'Supernova neutrinos',
  teaser: 'The first sign that a star in our neighbourhood is exploding, hours before the light.',
  short: [
    'When a star of at least eight solar masses runs out of fuel, its core collapses and the star explodes as a supernova. More than 99 percent of the energy leaves as neutrinos, within about ten seconds. The brilliant light that we associate with a supernova is only a small remainder. [sk-physics]',
    'The neutrinos also get a head start. They escape right away, while light has to wait until the explosion reaches the surface of the star, which takes hours. A neutrino detector can therefore tell astronomers that a supernova is about to appear in the sky. [snews-2008]',
  ],
  detailed: [
    {
      heading: 'Eleven particles that made history',
      paragraphs: [
        'On 23 February 1987 a star exploded in the Large Magellanic Cloud, a small neighbour of the Milky Way. The Kamiokande detector in Japan recorded 11 of its neutrinos, the first ever seen from a supernova. [sk-physics] Together, four detectors registered about two dozen. Photographs showed the star brightening only about three hours later. [raffelt] The few particles confirmed how scientists thought that massive stars die. No supernova has been seen in or near our galaxy since then. [sk-physics]',
      ],
    },
    {
      heading: 'What happens',
      paragraphs: [
        'During its life, a massive star builds up an iron core that can no longer produce energy. When the core becomes too heavy, it collapses under its own weight until it is as dense as an atomic nucleus. The infalling matter bounces back and starts a shock wave, which stalls at first. Neutrinos streaming out of the new neutron star probably heat the matter behind the shock and push it outwards again. In some cases that fails, and a black hole forms instead. [raffelt]',
        'The newborn neutron star is so dense that even neutrinos need a few seconds to get out. [raffelt] Their number, energy and timing would show us the inside of the collapse, which light can never do.',
      ],
    },
    {
      heading: 'How we detect them',
      paragraphs: [
        'Super-Kamiokande, the successor of Kamiokande, is a tank with 50,000 tons of water, 1,000 metres under a mountain in Gifu, Japan. About 13,000 light sensors on its wall watch for the faint flashes that neutrinos cause in the water. [sk-overview] A supernova in our galaxy is expected every 10 to 50 years, and would produce about 8,000 of these flashes. [sk-physics] To rule out false alarms, the SNEWS network compares several detectors and raises the alarm when they see something within ten seconds of each other. [snews-2008]',
        'Meanwhile scientists look for the faint background of neutrinos from all past supernovae in the universe. In June 2026 Super-Kamiokande reported a first indication of it. It is not strong enough to count as a discovery yet. [sk-2026]',
      ],
    },
  ],
  inSkyburst:
    'Alerts come from Super-Kamiokande and SNEWS. A real one would be a sensation, so the supernova you may see here is part of the simulation and marked as such. Test notices are hidden unless you ask for them.',
  sources: {
    'sk-physics': {
      authors: 'Super-Kamiokande Collaboration',
      title: 'Physics',
      publisher: 'Institute for Cosmic Ray Research, University of Tokyo',
      url: 'https://www-sk.icrr.u-tokyo.ac.jp/en/sk/about/research/',
    },
    'sk-overview': {
      authors: 'Super-Kamiokande Collaboration',
      title: 'Overview',
      publisher: 'Institute for Cosmic Ray Research, University of Tokyo',
      url: 'https://www-sk.icrr.u-tokyo.ac.jp/en/sk/about/outline/',
    },
    raffelt: {
      authors: 'G. G. Raffelt, H.-T. Janka and D. F. G. Fiorillo',
      title: 'Neutrinos from core-collapse supernovae',
      publisher: 'arXiv:2509.16306',
      year: 2025,
      url: 'https://arxiv.org/abs/2509.16306',
    },
    'snews-2008': {
      authors: 'K. Scholberg',
      title: 'The SuperNova Early Warning System',
      publisher: 'Astronomische Nachrichten 329, arXiv:0803.0531',
      year: 2008,
      url: 'https://arxiv.org/abs/0803.0531',
    },
    'sk-2026': {
      authors: 'Super-Kamiokande Collaboration',
      title: 'Super-Kamiokande Reports the First Indication of the Diffuse Supernova Neutrino Background',
      publisher: 'Institute for Cosmic Ray Research, University of Tokyo',
      year: 2026,
      url: 'https://www.icrr.u-tokyo.ac.jp/en/news/18046/',
    },
  },
}
