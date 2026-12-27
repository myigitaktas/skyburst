import { afterEach, expect, it, vi } from 'vitest'
import { currentNews, readFeed } from './news'

const item = (link: string, more = '') =>
  `<item><title>A &amp;amp; B</title><link>${link}</link><pubDate>Fri, 18 Dec 2026 12:00:00 +0100</pubDate>
   <description><![CDATA[<p>It is <b>old</b>.<img src="x"> […]</p>]]></description>${more}</item>`
const rss = (...items: string[]) => `<rss><channel><title>Feed</title>${items.join('')}</channel></rss>`

const saved = {
  source: 'NASA',
  title: 'Saved',
  summary: '',
  link: 'https://example.org/saved',
  publishedAt: '2026-12-20T00:00:00Z',
}

afterEach(() => vi.unstubAllGlobals())

it('reads headlines without their markup', () => {
  expect(readFeed({ source: 'ESO', rss: rss(item('https://example.org/1')) })).toEqual([
    {
      source: 'ESO',
      title: 'A & B',
      summary: 'It is old.…',
      link: 'https://example.org/1',
      publishedAt: '2026-12-18T11:00:00.000Z',
    },
  ])
})

it('leaves out unsafe links, other topics and unreadable feeds', () => {
  expect(readFeed({ source: 'ESO', rss: rss(item('javascript:alert(1)'), item('http://example.org/2')) })).toEqual([])
  const articles = rss(item('https://example.org/3'), item('https://example.org/4', '<category>Astrophysics</category>'))
  expect(readFeed({ source: 'NASA', rss: articles }).map(({ link }) => link)).toEqual(['https://example.org/4'])
  expect(readFeed({ source: 'ESO', rss: 'not a feed' })).toEqual([])
})

it('adds current news to the saved ones, which remain when the feeds fail', async () => {
  vi.stubGlobal('fetch', () =>
    Promise.resolve(Response.json([{ source: 'ESO', rss: rss(item('https://example.org/1')) }])),
  )
  expect((await currentNews([saved])).map(({ link }) => link)).toEqual([saved.link, 'https://example.org/1'])

  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')))
  expect(await currentNews([saved])).toEqual([saved])
})
