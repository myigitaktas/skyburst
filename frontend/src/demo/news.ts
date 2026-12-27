import type { NewsItem } from '../api'

interface Feed {
  source: string
  rss: string
}

const PAGE_SIZE = 40
const MAX_TITLE = 200
const MAX_SUMMARY = 400

/** The feed of NASA also covers the solar system. */
const CATEGORIES: Record<string, string | undefined> = { NASA: 'Astrophysics' }

/** Adds what the feeds say now to the saved news. The saved ones are all there is while the feeds are unreachable. */
export async function currentNews(saved: NewsItem[]): Promise<NewsItem[]> {
  const fresh = await fetchFeeds().catch(() => [])
  const byLink = new Map([...saved, ...fresh.flatMap(readFeed)].map((item) => [item.link, item]))
  return [...byLink.values()]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, PAGE_SIZE)
}

async function fetchFeeds(): Promise<Feed[]> {
  const response = await fetch('/api/news')
  return response.ok ? ((await response.json()) as Feed[]) : []
}

/** Follows the rules of `FeedParser` in `event-service`: no markup, short texts and https links only. */
export function readFeed({ source, rss }: Feed): NewsItem[] {
  const category = CATEGORIES[source]
  const articles = [...new DOMParser().parseFromString(rss, 'text/xml').querySelectorAll('item')]
  return articles.flatMap((article) => {
    const texts = (tag: string) => [...article.getElementsByTagName(tag)].map((element) => element.textContent.trim())
    const first = (tag: string) => texts(tag)[0] ?? ''
    if (category && !texts('category').includes(category)) return []

    const title = plain(first('title'), MAX_TITLE)
    const link = first('link')
    const published = Date.parse(first('pubDate'))
    if (!title || !link.startsWith('https://') || Number.isNaN(published)) return []
    const summary = plain(first('description'), MAX_SUMMARY)
    return [{ source, title, summary, link, publishedAt: new Date(published).toISOString() }]
  })
}

function plain(html: string, maxLength: number): string {
  // A document made this way runs no scripts and loads no images.
  const text = (new DOMParser().parseFromString(html, 'text/html').body.textContent ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/ ?\[…]$/, '…') // how WordPress marks a text that it has cut
  if (text.length <= maxLength) return text
  const end = text.lastIndexOf(' ', maxLength - 1)
  return `${text.slice(0, end > 0 ? end : maxLength - 1)}…`
}
