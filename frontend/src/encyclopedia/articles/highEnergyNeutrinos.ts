import type { Article } from '../article'
import { icecubeMission } from '../sources'

export const highEnergyNeutrinos: Article = {
  slug: 'high-energy-neutrinos',
  title: 'High-energy neutrinos',
  teaser: 'Almost ghostly particles that travel straight to us from the most violent places in the universe.',
  short: [
    'Neutrinos are particles with almost no mass that hardly ever react with anything. Billions of them pass through every square centimetre of your body each second without a trace, most of them made in the Sun or in the atmosphere. [icecube-2013] Now and then one arrives with an enormous energy, and that one probably had a more distant and more violent origin.',
    'Because they ignore almost everything in their way, neutrinos can bring us information from places that light cannot leave. The price is that catching one takes a gigantic detector. IceCube, at the South Pole, uses a cubic kilometre of ice. [icecube-2013]',
  ],
  detailed: [
    {
      heading: 'The first ones from far away',
      paragraphs: [
        'IceCube was finished in December 2010 after seven years of construction. In 2013 its team reported 28 neutrinos recorded between May 2010 and May 2012 that were too energetic to be explained by particles made in our atmosphere. It was the first solid evidence of neutrinos from natural particle accelerators far out in space. Their energies were more than a million times higher than those of the neutrinos seen from a supernova in 1987. [icecube-2013]',
        'Finding out where they come from took longer. On 22 September 2017 IceCube caught a neutrino with an energy of about 300 teraelectronvolts and alerted other observatories. Telescopes looked in that direction and found a galaxy about four billion light-years away that was flaring brightly. It is a blazar: a galaxy whose central black hole fires a jet straight at us. [icecube-2018] In 2022 the team also presented evidence for about 80 neutrinos from a much closer active galaxy, NGC 1068, 47 million light-years away. [icecube-2022]',
      ],
    },
    {
      heading: 'What makes them',
      paragraphs: [
        'Physicists expect high-energy neutrinos wherever nature accelerates protons and atomic nuclei to extreme speeds, because some of these particles hit gas or light and produce neutrinos. Suspected places include black holes, supernovae, pulsars and the active centres of galaxies. [icecube-2013] An electrically charged particle is bent by magnetic fields on its journey and forgets where it came from. A neutrino has no charge, so its direction still points back to its source.',
      ],
    },
    {
      heading: 'How we detect them',
      paragraphs: [
        'IceCube consists of 5,160 light sensors on 86 cables frozen into the ice. [icecube-2013] When a neutrino does hit an atomic nucleus, the fragments race through the ice and give off a faint blue glow, called Cherenkov light. A muon neutrino leaves a long track of light, and an electron neutrino a round cascade. [icecube-detect] The direction of a track can be determined to better than one degree, which is why alerts are based on tracks. [icecube-gcn]',
        'A single alert is never certain. Neutrinos from our own atmosphere can look the same. IceCube therefore sorts its alerts: about half of those called gold are expected to come from space, and about 30 percent of those called bronze. Together there are about 26 a year. [icecube-gcn]',
      ],
    },
  ],
  inSkyburst:
    'IceCube alerts appear as green triangles. The first notice is sent automatically, and a second one with a more careful position follows. [icecube-gcn]',
  accessed: '26 December 2026',
  sources: {
    'icecube-2013': {
      authors: 'IceCube Collaboration',
      title: 'IceCube pushes neutrinos to the forefront of astronomy',
      publisher: 'University of Wisconsin–Madison',
      year: 2013,
      url: 'https://icecube.wisc.edu/news/press-releases/2013/11/icecube-pushes-neutrinos-to-forefront-of-astronomy/',
    },
    'icecube-2018': {
      authors: 'IceCube Collaboration',
      title: 'IceCube neutrinos point to long-sought cosmic ray accelerator',
      publisher: 'University of Wisconsin–Madison',
      year: 2018,
      url: 'https://icecube.wisc.edu/news/view/586',
    },
    'icecube-2022': {
      authors: 'IceCube Collaboration',
      title: 'IceCube neutrinos give us first glimpse into the inner depths of an active galaxy',
      publisher: 'University of Wisconsin–Madison',
      year: 2022,
      url: 'https://icecube.wisc.edu/news/press-releases/2022/11/icecube-neutrinos-give-us-first-glimpse-into-the-inner-depths-of-an-active-galaxy/',
    },
    'icecube-detect': {
      authors: 'IceCube Masterclass',
      title: 'Detecting Neutrinos',
      publisher: 'University of Wisconsin–Madison',
      url: 'https://masterclass.icecube.wisc.edu/en/icecube-and-neutrinos/detecting-neutrinos/',
    },
    'icecube-gcn': icecubeMission,
  },
}
