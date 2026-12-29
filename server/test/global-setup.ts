import { execFileSync } from 'node:child_process'
import { Client } from 'pg'

// The tests get a database of their own, on the server DATABASE_URL points to.
// It is created before the first test and dropped after the last one.
const name = `test_${process.pid}_${Date.now()}`
const serverUrl = process.env.DATABASE_URL

async function runOnServer(sql: string) {
  const client = new Client({ connectionString: serverUrl })
  await client.connect()
  try {
    await client.query(sql)
  } finally {
    await client.end()
  }
}

export async function globalSetup() {
  if (!serverUrl) throw new Error('DATABASE_URL is not set')
  await runOnServer(`CREATE DATABASE ${name}`)

  // The test files run in child processes, which inherit this.
  const url = new URL(serverUrl)
  url.pathname = `/${name}`
  process.env.DATABASE_URL = url.href
  try {
    execFileSync('npm', ['run', '--silent', 'db:migrate'], { stdio: 'pipe' })
  } catch (error) {
    // Node skips the teardown when the setup fails.
    await globalTeardown()
    throw error
  }
}

export async function globalTeardown() {
  await runOnServer(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`)
}
