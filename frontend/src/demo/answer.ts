import { currentNews } from './news'
import type { Snapshot } from './snapshot'

const PAGE_SIZE = 50

/** Answers the requests of the page from a snapshot, the way `event-service` would. */
export async function answer(snapshot: Snapshot, path: string): Promise<Response> {
  const { pathname, searchParams } = new URL(path, 'http://demo')
  const [, eventId, revisionId] = /^\/api\/events\/([^/]+)(?:\/revisions\/([^/]+)\/raw)?$/.exec(pathname) ?? []

  if (revisionId) return found(snapshot.notices[revisionId])
  if (eventId) return found(snapshot.events.find(({ event }) => event.id === eventId))
  switch (pathname) {
    case '/api/events':
      return Response.json(eventPage(snapshot, searchParams))
    case '/api/source':
      return Response.json({ mode: 'SNAPSHOT', lastContact: snapshot.savedAt, firstEvent: snapshot.events.at(-1)?.event.triggerTime })
    case '/api/news':
      return Response.json(await currentNews(snapshot.news))
    case '/api/watches':
    case '/api/notifications':
      return Response.json([])
    default:
      return found(undefined)
  }
}

function eventPage(snapshot: Snapshot, query: URLSearchParams) {
  const messenger = query.get('messenger')
  const start = Number(query.get('after') ?? 0)
  const end = start + PAGE_SIZE
  const matching = snapshot.events
    .map(({ event }) => event)
    .filter((event) => !messenger || event.messenger === messenger)
  return { events: matching.slice(start, end), next: end < matching.length ? String(end) : null }
}

const found = (body: unknown) =>
  body === undefined ? Response.json({ detail: 'Not part of this demo' }, { status: 404 }) : Response.json(body)
