import type { Article } from '../article'

export const xrayTransients: Article = {
  slug: 'x-ray-transients',
  title: 'X-ray transients',
  teaser: 'Sources that suddenly light up in X-rays, often black holes swallowing gas.',
  short: [
    'An X-ray transient is a source that was faint or invisible and suddenly shines brightly in X-rays. The name describes what we see, not what causes it, so very different things belong to this group.',
    'A typical example is a black hole that slowly pulls gas from a companion star. The gas collects in a disk around it. From time to time the disk becomes unstable and a flood of gas falls towards the black hole, like an avalanche. The hot gas can then become one of the brightest X-ray sources in the sky. [nicer-2019]',
  ],
  detailed: [
    {
      heading: 'Watching the whole sky',
      paragraphs: [
        'Nobody knows in advance where a transient will appear, so the best way to find one is to look everywhere all the time. The Japanese instrument MAXI has done this since August 2009 from the International Space Station. It was the first experiment installed on the outer platform of the Japanese laboratory Kibo. [maxi-heasarc]',
        'A good example is MAXI J1820+070. Nobody knew that this black hole existed until MAXI noticed an outburst on 11 March 2018. Within days it was one of the brightest X-ray sources in the sky. It is about 10,000 light-years away. [nicer-2019]',
      ],
    },
    {
      heading: 'What happens',
      paragraphs: [
        'Gravity and magnetic forces heat the gas in the disk to millions of degrees, hot enough to glow in X-rays. Above the disk is an even hotter region of particles, the corona, at about a billion degrees. During the outburst of 2018, this corona shrank from about 160 to 16 kilometres in height. Why disks become unstable in the first place is still poorly understood. [nicer-2019]',
        'Other transients last only seconds or minutes. Some of them belong to gamma-ray bursts, whose afterglow is bright in X-rays.',
      ],
    },
    {
      heading: 'How we detect them',
      paragraphs: [
        'MAXI looks through narrow slits at a long strip of sky. As the space station circles the Earth once every 90 minutes, that strip sweeps over almost the entire sky. An alert can go out within minutes. [maxi-2009] Einstein Probe, launched on 9 January 2024 by China with European partners, works differently. Its telescope imitates the eye of a lobster: a mosaic of tiny square channels reflects X-rays to a focus. It sees 3,600 square degrees at once, almost a tenth of the whole sky. [ep-heasarc]',
      ],
    },
  ],
  inSkyburst:
    'MAXI and Einstein Probe report these events. A new source sometimes turns out to be a false alarm or an old acquaintance, and the notice is then withdrawn. The simulation includes such a case.',
  accessed: '26 December 2026',
  sources: {
    'nicer-2019': {
      authors: 'NASA',
      title: "NASA's NICER Mission Maps 'Light Echoes' of New Black Hole",
      publisher: 'NASA Goddard Space Flight Center',
      year: 2019,
      url: 'https://www.nasa.gov/universe/nasas-nicer-mission-maps-light-echoes-of-new-black-hole/',
    },
    'maxi-heasarc': {
      authors: 'HEASARC',
      title: 'The Monitor of All-sky X-ray Image (MAXI)',
      publisher: 'NASA Goddard Space Flight Center',
      url: 'https://heasarc.gsfc.nasa.gov/docs/maxi/maxi.html',
    },
    'maxi-2009': {
      authors: 'M. Matsuoka and others',
      title: 'The MAXI Mission on the ISS: Science and Instruments for Monitoring All Sky X-Ray Images',
      publisher: 'arXiv:0906.0631',
      year: 2009,
      url: 'https://arxiv.org/abs/0906.0631',
    },
    'ep-heasarc': {
      authors: 'HEASARC',
      title: 'Einstein Probe',
      publisher: 'NASA Goddard Space Flight Center',
      url: 'https://heasarc.gsfc.nasa.gov/docs/heasarc/missions/einstein_probe.html',
    },
  },
}
