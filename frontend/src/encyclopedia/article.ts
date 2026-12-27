import type { Source } from '../citations/citations'

export interface Section {
  heading: string
  paragraphs: string[]
}

export interface Article {
  slug: string
  title: string
  teaser: string
  short: string[]
  detailed: Section[]
  /** How this topic appears on the live page. */
  inSkyburst: string
  sources: Record<string, Source>
}

export const allParagraphs = (article: Article): string[] => [
  ...article.short,
  ...article.detailed.flatMap((section) => section.paragraphs),
  article.inSkyburst,
]
