import type { Article } from '../article'
import { imagineNeutronStars, nasaBlackHoleTypes, nasaStarTypes, nasaStars, skPhysics } from '../sources'

export const stars: Article = {
  slug: 'stars',
  title: 'Stars',
  teaser: 'Glowing balls of gas whose mass decides how long they live and how they die.',
  short: [
    'A star is a ball of hot gas, mostly hydrogen with some helium. In its core, hydrogen is fused into helium. This releases the energy that makes the star shine, and it also holds the star up against its own weight. The Milky Way alone has more than 100 billion stars. [nasa-stars]',
    'What becomes of a star depends mostly on its mass. Heavy stars waste their fuel, live for only a few million years and explode. Light ones glow faintly, some of them for trillions of years. [nasa-stars] What is left in the end is a white dwarf, a neutron star or a black hole.',
  ],
  detailed: [
    {
      heading: 'How a star is born',
      paragraphs: [
        'Stars form in cold clouds of gas that can be hundreds of light-years wide and contain up to 10 million times the mass of the Sun. Where the gas is densest, gravity pulls it together into clumps, and a clump that collapses becomes a protostar. At first it shines only because it is shrinking. Millions of years later the core is hot enough to fuse hydrogen, and the star settles into the longest part of its life. [nasa-stars]',
      ],
    },
    {
      heading: 'The quiet years',
      paragraphs: [
        'About 90 percent of all stars are in this stage, called the main sequence. Our Sun is 4.6 billion years old and will stay in it for about 5 billion years more. [star-types] During this time a star slowly becomes brighter. For the Earth that matters long before the Sun dies: in about a billion years, it will probably be too hot for life as we know it. [schroeder]',
      ],
    },
    {
      heading: 'The end of a light star',
      paragraphs: [
        'When the hydrogen in the core runs out, a star like the Sun swells into a red giant. Calculations give the Sun a radius of up to 256 times its present one, and the Earth would then be swallowed. [schroeder] Afterwards the giant sheds its outer layers. Its core remains as a white dwarf, about the size of the Earth, and cools over billions of years. [star-types]',
      ],
    },
    {
      heading: 'The end of a heavy star',
      paragraphs: [
        'A star of more than about eight solar masses goes on to fuse heavier and heavier elements, until its core consists of iron. The last step takes only days. [nasa-stars] Iron yields no energy, so the core collapses, and the star usually explodes as a supernova. More than 99 percent of the energy leaves as neutrinos. [sk-physics]',
        'If the collapsing core has between about one and three solar masses, it becomes a neutron star. A heavier one becomes a black hole. [neutron-stars] New black holes have from a few to hundreds of solar masses. [black-hole-types] Which stars take which path is still being studied.',
      ],
    },
  ],
  inSkyburst:
    'Many events on the map come from the last moments of a star. In the star simulator you can choose the mass of a star, add planets and watch a whole life in a minute.',
  simulator: true,
  accessed: '28 December 2026',
  sources: {
    'nasa-stars': nasaStars,
    'star-types': nasaStarTypes,
    schroeder: {
      authors: 'K.-P. Schröder and R. C. Smith',
      title: 'Distant future of the Sun and Earth revisited',
      publisher: 'arXiv:0801.4031',
      year: 2008,
      url: 'https://arxiv.org/abs/0801.4031',
    },
    'sk-physics': skPhysics,
    'neutron-stars': imagineNeutronStars,
    'black-hole-types': nasaBlackHoleTypes,
  },
}
