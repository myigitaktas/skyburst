import { describe, expect, it } from 'vitest'
import { citedKeys } from '../../citations/citations'
import { allParagraphs } from '../article'
import { articleAbout, articles } from '.'

describe.each(articles.map((article) => [article.slug, article] as const))('%s', (_, article) => {
  it('cites exactly the sources it lists', () => {
    const cited = new Set(citedKeys(allParagraphs(article)))
    expect([...cited].sort()).toEqual(Object.keys(article.sources).sort())
  })

  it('has a short version and a detailed one of at least four paragraphs', () => {
    expect(article.short.length).toBeLessThanOrEqual(2)
    expect(article.detailed.flatMap((section) => section.paragraphs).length).toBeGreaterThanOrEqual(4)
  })
})

it('finds the article that explains an event', () => {
  expect(articleAbout({ mission: 'IceCube', messenger: 'NEUTRINO' }).slug).toBe('high-energy-neutrinos')
  expect(articleAbout({ mission: 'SNEWS', messenger: 'NEUTRINO' }).slug).toBe('supernova-neutrinos')
  expect(articleAbout({ mission: 'CHIME', messenger: 'ELECTROMAGNETIC' }).slug).toBe('fast-radio-bursts')
  expect(articleAbout({ mission: 'SVOM', messenger: 'ELECTROMAGNETIC' }).slug).toBe('gamma-ray-bursts')
})
