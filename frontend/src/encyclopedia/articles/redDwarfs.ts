import type { Article } from '../article'
import { nasaStarTypes } from '../sources'

export const redDwarfs: Article = {
  slug: 'red-dwarfs',
  title: 'Red dwarfs',
  teaser: 'The smallest and most common stars, which will outlive all the others.',
  short: [
    'Red dwarfs are the smallest and coolest stars that fuse hydrogen. They have only a fraction of the size and mass of the Sun, and most of them look rather orange. About three quarters of the stars in the Milky Way are red dwarfs. [star-types] They are so faint that you cannot see a single one without a telescope.',
    'They use their fuel so slowly that the smallest ones can shine for about ten trillion years, [laughlin] hundreds of times longer than the universe has existed. No red dwarf has ever died of old age.',
  ],
  detailed: [
    {
      heading: 'Why they last so long',
      paragraphs: [
        'In the Sun, only the hydrogen in the core is used up. The smallest red dwarfs stir their gas all the way through, so nearly all of their hydrogen reaches the core in time. According to calculations, they never swell into red giants. They slowly become brighter and hotter instead, and end as white dwarfs made of helium. [laughlin]',
      ],
    },
    {
      heading: 'Planets around red dwarfs',
      paragraphs: [
        'Our nearest neighbour among the stars, Proxima Centauri, is a red dwarf just over four light-years away. In 2016 astronomers announced a planet there with at least 1.3 times the mass of the Earth. Its year lasts only 11.2 days, because it is 20 times closer to its star than we are to the Sun. Since the star is so faint, water could still be liquid there. [proxima]',
        'The red dwarf TRAPPIST-1, about 40 light-years away, even has seven rocky planets. Three of them were found to be in the zone where water could be liquid. [trappist]',
      ],
    },
    {
      heading: 'A difficult neighbourhood',
      paragraphs: [
        'Red dwarfs are often restless. Their flares could strip the air from a nearby planet over time, or make its surface hostile to life. [flares] In 2023 the James Webb Space Telescope measured about 230 °C on the day side of the innermost planet of TRAPPIST-1. That suggests that it has no air worth mentioning. [webb] Whether planets further out have kept theirs is an open question.',
      ],
    },
  ],
  inSkyburst:
    'The alerts on the map rarely have anything to do with red dwarfs, because they do not explode. In the star simulator, choose the example “Red dwarf” and see how close a planet has to be to stay warm, and what that does to its air.',
  simulator: true,
  accessed: '28 December 2026',
  sources: {
    'star-types': nasaStarTypes,
    laughlin: {
      authors: 'G. Laughlin, P. Bodenheimer and F. C. Adams',
      title: 'The End of the Main Sequence',
      publisher: 'The Astrophysical Journal 482, 420',
      year: 1997,
      url: 'https://doi.org/10.1086/304125',
    },
    proxima: {
      authors: 'European Southern Observatory',
      title: 'Planet Found in Habitable Zone Around Nearest Star',
      publisher: 'ESO',
      year: 2016,
      url: 'https://www.eso.org/public/news/eso1629/',
    },
    trappist: {
      authors: 'NASA',
      title: 'Largest Batch of Earth-size Habitable Zone Planets Found Orbiting TRAPPIST-1',
      publisher: 'NASA',
      url: 'https://science.nasa.gov/exoplanets/trappist1/',
    },
    flares: {
      authors: 'NASA, ESA and STScI',
      title: 'Flaring Red Dwarf Star (Illustration)',
      publisher: 'NASA Image and Video Library',
      year: 2017,
      url: 'https://images.nasa.gov/details/PIA21473',
    },
    webb: {
      authors: 'NASA Webb Mission Team',
      title: "NASA's Webb Measures the Temperature of a Rocky Exoplanet",
      publisher: 'NASA',
      year: 2023,
      url: 'https://science.nasa.gov/missions/webb/nasas-webb-measures-the-temperature-of-a-rocky-exoplanet/',
    },
  },
}
