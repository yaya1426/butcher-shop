import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import { app } from '../src/app.ts'
import { db } from '../src/data/db.ts'

const server = app.listen(0)
let url: string

before(async () => {
  if (!server.listening) await once(server, 'listening')
  const address = server.address()
  assert(address && typeof address === 'object')
  url = `http://127.0.0.1:${address.port}/api/health`
})

after(() => server.close())

test('answers ok while the database is reachable', async () => {
  const response = await fetch(url)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok', database: 'ok' })
})

test('answers 503 when the database is not', async () => {
  await db.close()
  const response = await fetch(url)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { status: 'error', database: 'unreachable' })
})
