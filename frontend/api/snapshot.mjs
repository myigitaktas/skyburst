// Passes on the newest saved events, so that they reach the demo without a new deployment. Browsers may not read release
// files of GitHub from another website. The address is fixed, so nobody can make this fetch anything else.
const SNAPSHOT = 'https://github.com/myigitaktas/skyburst/releases/download/demo-data/snapshot.json'
const TIMEOUT_MS = 8_000
const MAX_LENGTH = 4_000_000 // Vercel sends at most 4.5 MB

export default {
  async fetch(request) {
    // Every other query would be a new entry in the cache and reach GitHub again.
    if (request.method !== 'GET' || new URL(request.url).search) return new Response(null, { status: 400 })

    const text = await read().catch((error) => console.warn(String(error)))
    // The page then shows the events that were saved in the repository.
    if (!text) return new Response(null, { status: 404, headers: cachedFor(300) })
    return new Response(text, { headers: { 'Content-Type': 'application/json', ...cachedFor(900) } })
  },
}

async function read() {
  const response = await fetch(SNAPSHOT, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!response.ok) throw new Error(`GitHub answered with status ${response.status}`)
  const text = await response.text()
  if (text.length > MAX_LENGTH) throw new Error('The saved events are too large')
  JSON.parse(text)
  return text
}

const cachedFor = (seconds) => ({
  'Cache-Control': `public, max-age=0, s-maxage=${seconds}, stale-while-revalidate=86400`,
})
