/**
 * Seeds the 5 rooms, philosophers and concepts from ../../seed/seed-data.json.
 *
 * Prerequisites (all from Phase 2):
 *   - `amplify push` has run, so `src/amplifyconfiguration.json` exists.
 *   - A confirmed Cognito user exists (rooms/philosophers/concepts require a
 *     signed-in identity because of the `private` auth rule).
 *
 * Usage (from the frontend/ directory):
 *   SEED_EMAIL=you@example.com SEED_PASSWORD='YourPass1!' npm run seed
 *
 * It is idempotent-ish: it will happily create duplicates if run twice, so run
 * it once. Delete extras from the AppSync console if needed.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { Amplify } from 'aws-amplify'
import { signIn, signOut } from 'aws-amplify/auth'
import { generateClient } from 'aws-amplify/api'
import {
  createRoom,
  createPhilosopher,
  createConcept,
} from '../src/graphql/operations.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))

function loadJSON(path) {
  return JSON.parse(readFileSync(resolve(__dirname, path), 'utf8'))
}

async function main() {
  const email = process.env.SEED_EMAIL
  const password = process.env.SEED_PASSWORD
  if (!email || !password) {
    console.error('✖ Set SEED_EMAIL and SEED_PASSWORD env vars (a confirmed Cognito user).')
    process.exit(1)
  }

  let config
  try {
    config = loadJSON('../src/amplifyconfiguration.json')
  } catch {
    console.error('✖ src/amplifyconfiguration.json not found. Run `amplify push` first.')
    process.exit(1)
  }
  Amplify.configure(config)

  console.log('→ Signing in as', email)
  await signIn({ username: email, password })
  const client = generateClient()

  const data = loadJSON('../../seed/seed-data.json')

  const run = async (label, op, items, toInput) => {
    console.log(`→ Seeding ${items.length} ${label}…`)
    for (const item of items) {
      try {
        await client.graphql({ query: op, variables: { input: toInput(item) } })
        process.stdout.write(`  ✓ ${item.name}\n`)
      } catch (e) {
        process.stdout.write(`  ✖ ${item.name}: ${e?.errors?.[0]?.message ?? e.message}\n`)
      }
    }
  }

  await run('rooms', createRoom, data.rooms, (r) => ({
    name: r.name,
    description: r.description,
    roomType: r.roomType,
    membersCount: r.membersCount ?? 0,
  }))

  await run('philosophers', createPhilosopher, data.philosophers, (p) => ({
    name: p.name,
    bio: p.bio,
    mainIdeology: p.mainIdeology,
    era: p.era,
    keyWorks: p.keyWorks,
  }))

  await run('concepts', createConcept, data.concepts, (c) => ({
    name: c.name,
    definition: c.definition,
    relatedIdeologies: c.relatedIdeologies,
    postCount: c.postCount ?? 0,
  }))

  await signOut()
  console.log('✔ Seeding complete.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
