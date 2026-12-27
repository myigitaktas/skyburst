// Sends the events of a running Skyburst to the demo every hour, see docs/deployment.md.
import { setTimeout as wait } from 'node:timers/promises'
import { publish } from './release.mjs'
import { readSnapshot, summary, toJson } from './snapshot.mjs'

const MINUTE = 60_000
const { SKYBURST_URL = 'http://frontend:8080', DEMO_REPOSITORY, DEMO_GITHUB_TOKEN } = process.env
if (!DEMO_REPOSITORY || !DEMO_GITHUB_TOKEN) {
  console.error('Set DEMO_GITHUB_TOKEN in .env to publish events')
  process.exit(1)
}
process.on('SIGTERM', () => process.exit(0))

let published = null
await wait(5 * MINUTE) // after a pause, Skyburst first catches up on what it has missed
for (;;) {
  try {
    const snapshot = await readSnapshot(SKYBURST_URL)
    if (snapshot.savedAt === published) throw new Error('Skyburst has lost contact with NASA')
    await publish(toJson(snapshot), { repository: DEMO_REPOSITORY, token: DEMO_GITHUB_TOKEN })
    published = snapshot.savedAt
    console.log(`Published ${summary(snapshot)}`)
  } catch (error) {
    console.error(`Nothing published: ${error.message}`)
  }
  await wait(60 * MINUTE)
}
