import { afterEach, expect, it, vi } from 'vitest'
import { publish } from './release.mjs'
import { readSnapshot, toJson } from './snapshot.mjs'

afterEach(() => vi.unstubAllGlobals())

const event = (id, daysAgo) => ({ id, triggerTime: new Date(Date.now() - daysAgo * 86_400_000).toISOString() })

function skyburst(source, events) {
  const answers = { '/api/source': source, '/api/events?limit=200': { events, next: null }, '/api/news': [] }
  vi.stubGlobal('fetch', async (url) => {
    const path = url.replace('http://skyburst', '')
    const id = path.split('/')[3]
    if (path.endsWith('/raw')) return Response.json({ contact: 'someone@example.org' })
    return Response.json(answers[path] ?? { event: event(id, 1), revisions: [{ id: 7 }], related: [{ event: event('test', 1) }] })
  })
}

it('saves the last month without tests and addresses', async () => {
  skyburst({ mode: 'GCN', lastContact: 'now' }, [event('new', 1), event('old', 50)])
  const snapshot = JSON.parse(toJson(await readSnapshot('http://skyburst')))
  expect(snapshot.savedAt).toBe('now')
  expect(snapshot.events.map(({ event, related }) => [event.id, related.length])).toEqual([['new', 0]])
  expect(snapshot.notices).toEqual({ 7: { contact: '[address removed]' } })
})

it('never saves simulated events', async () => {
  skyburst({ mode: 'REPLAY', lastContact: null }, [event('new', 1)])
  await expect(readSnapshot('http://skyburst')).rejects.toThrow('simulated')
})

it('replaces the published file only after the new one has arrived', async () => {
  const calls = []
  vi.stubGlobal('fetch', async (url, { method }) => {
    calls.push(`${method} ${url.replace('https://api.github.com/repos/me/sky', '')}`)
    if (method === 'DELETE') return new Response(null, { status: 204 })
    return Response.json({
      id: 2,
      upload_url: 'https://uploads.github.com/9/assets{?name,label}',
      assets: [{ id: 1, name: 'snapshot.json' }],
    })
  })
  await publish('{}', { repository: 'me/sky', token: 'secret' })
  expect(calls).toEqual([
    'GET /releases/tags/demo-data',
    'POST https://uploads.github.com/9/assets?name=snapshot-upload.json',
    'DELETE /releases/assets/1',
    'PATCH /releases/assets/2',
  ])
})
