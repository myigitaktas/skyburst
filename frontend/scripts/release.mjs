const TAG = 'demo-data'
const FILE = 'snapshot.json'
const UPLOAD = 'snapshot-upload.json'

/** Replaces the file from which the demo reads its events. It belongs to a release, so no commits or deployments follow. */
export async function publish(json, { repository, token, api = 'https://api.github.com' }) {
  async function call(method, url, body, type = 'application/json') {
    const response = await fetch(url.startsWith('http') ? url : `${api}/repos/${repository}${url}`, {
      method,
      body,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'User-Agent': 'Skyburst',
        ...(body && { 'Content-Type': type }),
      },
      signal: AbortSignal.timeout(60_000),
    })
    if (response.status === 404 && method === 'GET') return null
    if (!response.ok) throw new Error(`GitHub refused to ${method} with status ${response.status}`)
    return response.status === 204 ? null : response.json()
  }

  const release =
    (await call('GET', `/releases/tags/${TAG}`)) ??
    (await call(
      'POST',
      '/releases',
      JSON.stringify({
        tag_name: TAG,
        name: 'Events of the demo',
        body: 'Real events that a running Skyburst saved for the demo. This file is replaced automatically.',
        prerelease: true,
      }),
    ))
  const asset = (name) => release.assets.find((candidate) => candidate.name === name)

  // Uploaded under another name first, so the old file is missing only for a moment.
  const leftover = asset(UPLOAD)
  if (leftover) await call('DELETE', `/releases/assets/${leftover.id}`)
  const uploaded = await call('POST', release.upload_url.replace(/\{.*$/, `?name=${UPLOAD}`), json)
  const previous = asset(FILE)
  if (previous) await call('DELETE', `/releases/assets/${previous.id}`)
  await call('PATCH', `/releases/assets/${uploaded.id}`, JSON.stringify({ name: FILE }))
}
