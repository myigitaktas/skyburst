const PAUSE_MS = 120 // stays below the request limit of the web server
const DAYS = 32
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)+/g

/** Reads the real events of the last month and the news from a running Skyburst. */
export async function readSnapshot(server) {
  async function get(path) {
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS))
    const response = await fetch(server + path)
    if (!response.ok) throw new Error(`${path} failed with status ${response.status}`)
    return response.json()
  }

  const { mode, lastContact } = await get('/api/source')
  if (mode !== 'GCN') throw new Error('This Skyburst shows simulated events. The demo is for real ones.')
  if (!lastContact) throw new Error('Skyburst has no contact with NASA yet')

  const listed = []
  const oldest = Date.now() - DAYS * 86_400_000
  let next = null
  do {
    const page = await get(`/api/events?limit=200${next ? `&after=${encodeURIComponent(next)}` : ''}`)
    listed.push(...page.events.filter(({ triggerTime }) => Date.parse(triggerTime) > oldest))
    next = page.events.length > 0 && listed.at(-1)?.id === page.events.at(-1).id ? page.next : null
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
  if (events.length === 0) throw new Error('There are no events to save')
  // Events can be missing after the last contact, so the copy is only as new as that.
  return { savedAt: lastContact, events, notices, news: await get('/api/news') }
}

/** Some notices name a contact person, whose address the demo need not spread. */
export const toJson = (snapshot) =>
  JSON.stringify(
    snapshot,
    (_, value) => (typeof value === 'string' ? value.replace(EMAIL, '[address removed]') : value),
    1,
  ) + '\n'

export const summary = ({ events, notices, news }) =>
  `${events.length} events, ${Object.keys(notices).length} notices and ${news.length} headlines`
