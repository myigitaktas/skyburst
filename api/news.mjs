// The only server code of the demo. Fetches the news feeds, because browsers may not read them from another website.
// Vercel keeps the answer for an hour, so NASA and ESO are asked rarely, however many visitors there are.

// Both allow their texts to be reused with credit. The addresses are fixed, so nobody can make this fetch anything else.
const FEEDS = [
  { source: 'NASA', url: 'https://www.nasa.gov/category/universe/feed/' },
  { source: 'ESO', url: 'https://www.eso.org/public/news/feed/' },
]
const TIMEOUT_MS = 8_000
const MAX_LENGTH = 5_000_000

async function read({ source, url }) {
  const response = await fetch(url, { headers: { 'User-Agent': 'Skyburst' }, signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!response.ok) throw new Error(`${source} answered with status ${response.status}`)
  const text = await response.text()
  if (text.length > MAX_LENGTH) throw new Error(`The feed of ${source} is too large`)
  // Whole articles make up most of a feed, and only headlines and summaries are shown.
  return { source, rss: text.replace(/<content:encoded>.*?<\/content:encoded>/gs, '') }
}

export default {
  async fetch(request) {
    // Every other query would be a new entry in the cache and reach the feeds again.
    if (request.method !== 'GET' || new URL(request.url).search) return new Response(null, { status: 400 })

    const results = await Promise.allSettled(FEEDS.map(read))
    for (const { reason } of results) if (reason) console.warn(String(reason))
    const feeds = results.filter(({ status }) => status === 'fulfilled').map(({ value }) => value)
    if (feeds.length === 0) return new Response(null, { status: 502 })
    const seconds = feeds.length === FEEDS.length ? 3600 : 300
    return Response.json(feeds, {
      headers: { 'Cache-Control': `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=86400` },
    })
  },
}
