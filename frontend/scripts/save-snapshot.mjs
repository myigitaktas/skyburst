// Saves the real events and the news of a running Skyburst as the copy that is built into the demo:
//   node scripts/save-snapshot.mjs http://localhost:3000
import { writeFile } from 'node:fs/promises'
import { readSnapshot, summary, toJson } from './snapshot.mjs'

const snapshot = await readSnapshot(process.argv[2] ?? 'http://localhost:3000')
await writeFile(new URL('../src/demo/snapshot.json', import.meta.url), toJson(snapshot))
console.log(`Saved ${summary(snapshot)}`)
