import assert from 'node:assert/strict'
import { once } from 'node:events'
import { app } from '../../src/app.ts'

type Options = {
  method?: string
  body?: unknown
  /** The value of the session cookie. */
  session?: string | undefined
  /** The visitor's address, as Caddy and nginx pass it on. */
  ip?: string
}

/** Starts the real app on a free port. Requests go through all of its layers. */
export async function startApi() {
  const server = app.listen(0)
  await once(server, 'listening')
  const address = server.address()
  assert(address && typeof address === 'object')
  const base = `http://127.0.0.1:${address.port}`

  async function request(path: string, options: Options = {}) {
    const { method = 'GET', body, session, ip = '203.0.113.1' } = options
    const headers: Record<string, string> = { 'X-Forwarded-For': `${ip}, 172.18.0.2` }
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    if (session) headers.Cookie = `session=${session}`
    const response = await fetch(base + path, {
      method,
      headers,
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
    const text = await response.text()
    const setCookie = response.headers.get('set-cookie')
    return {
      status: response.status,
      body: text ? JSON.parse(text) : undefined,
      setCookie,
      session: /^session=([^;]+)/.exec(setCookie ?? '')?.[1],
    }
  }

  return { base, request, close: () => server.close() }
}
