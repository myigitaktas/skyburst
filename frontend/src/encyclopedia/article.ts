/** A published source. Articles refer to it as [key] inside their text. */
export interface Source {
  authors: string
  title: string
  publisher: string
  year?: number
  url: string
}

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

const CITATION = /\[([a-z0-9-]+)\]/g

export type TextPart = { text: string } | { citation: string }

/** Splits a paragraph into plain text and citation keys. */
export function parseCitations(paragraph: string): TextPart[] {
  return paragraph
    .split(CITATION)
    .map((part, index) => (index % 2 === 0 ? { text: part } : { citation: part }))
    .filter((part) => !('text' in part) || part.text !== '')
}

export function citedKeys(paragraphs: string[]): string[] {
  return paragraphs.flatMap(parseCitations).flatMap((part) => ('citation' in part ? [part.citation] : []))
}

export const allParagraphs = (article: Article): string[] => [
  ...article.short,
  ...article.detailed.flatMap((section) => section.paragraphs),
  article.inSkyburst,
]
