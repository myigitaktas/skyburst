// Saves the real events and the news of a running Skyburst for the demo:
//   node scripts/save-snapshot.mjs http://localhost:3000
import { writeFile } from 'node:fs/promises'

const server = process.argv[2] ?? 'http://localhost:3000'
const target = new URL('../src/demo/snapshot.json', import.meta.url)
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g
const PAUSE_MS = 120 // stays below the request limit of the web server

async function get(path) {
  await new Promise((resolve) => setTimeout(resolve, PAUSE_MS))
  const response = await fetch(server + path)
  if (!response.ok) throw new Error(`${path} failed with status ${response.status}`)
  return response.json()
}

const { mode } = await get('/api/source')
if (mode !== 'GCN') throw new Error('This Skyburst shows simulated events. The demo is for real ones.')

const listed = []
let next = null
do {
  const page = await get(`/api/events?limit=200${next ? `&after=${encodeURIComponent(next)}` : ''}`)
  listed.push(...page.events)
  next = page.next
} while (next)
const ids = new Set(listed.map(({ id }) => id))

const events = []
const notices = {}
for (const { id } of listed) {
  const detail = await get(`/api/events/${id}`)
  // Leaves out tests, which the list does not contain either.
  events.push({ ...detail, related: detail.related.filter(({ event }) => ids.has(event.id)) })
  for (const revision of detail.revisions) {
    notices[revision.id] = await get(`/api/events/${id}/revisions/${revision.id}/raw`)
  }
}

const snapshot = { savedAt: new Date().toISOString(), events, notices, news: await get('/api/news') }
// Some notices name a contact person, whose address the demo need not spread.
const mask = (_, value) => (typeof value === 'string' ? value.replace(EMAIL, '[address removed]') : value)
await writeFile(target, JSON.stringify(snapshot, mask, 1) + '\n')
console.log(`Saved ${events.length} events, ${Object.keys(notices).length} notices and ${snapshot.news.length} headlines`)
