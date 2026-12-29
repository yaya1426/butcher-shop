import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { after, before, beforeEach, test } from 'node:test'
import { db } from '../src/data/db.ts'
import { createAdmin, logIn as logInDirectly } from '../src/services/auth.service.ts'
import { startApi } from './helpers/api.ts'
import { emptyDatabase } from './helpers/database.ts'
import { addUser, PASSWORD } from './helpers/users.ts'

const { User, Session } = db.orm.public
const ADMIN = 'owner@example.com'
const CUSTOMER = 'customer@example.com'

let api: Awaited<ReturnType<typeof startApi>>
let nextIp = 1

before(async () => {
  api = await startApi()
})

beforeEach(async () => {
  await emptyDatabase()
  await addUser(ADMIN, 'admin')
  await addUser(CUSTOMER, 'customer')
})

after(async () => {
  api.close()
  await db.close()
})

/** Each login comes from its own address unless given one, so the attempt limit stays out of the way. */
function logIn(email: string, app = 'store', password = PASSWORD, ip = `198.51.100.${nextIp++}`) {
  return api.request('/api/auth/login', { method: 'POST', body: { email, password, app }, ip })
}

const me = (session?: string) => api.request('/api/auth/me', { session })
const admin = (session?: string) => api.request('/api/admin/anything', { session })

test('an admin logs in to both apps', async () => {
  for (const app of ['admin', 'store']) {
    const login = await logIn(ADMIN, app)
    assert.equal(login.status, 200)
    assert.equal(login.body.user.isAdmin, true)
    assert.match(login.setCookie ?? '', /Max-Age=2592000;.*HttpOnly; SameSite=Lax/)
    assert.equal((await me(login.session)).body.user.email, ADMIN)
  }
})

test('the email matches in any case and with spaces around it', async () => {
  assert.equal((await logIn('  OWNER@Example.com ')).status, 200)
})

test('a wrong password and an unknown email get the same answer', async () => {
  const wrong = await logIn(ADMIN, 'admin', 'wrong password')
  const unknown = await logIn('nobody@example.com', 'admin')
  assert.equal(wrong.status, 401)
  assert.equal(wrong.body.error.code, 'INVALID_CREDENTIALS')
  assert.deepEqual([unknown.status, unknown.body], [wrong.status, wrong.body])
})

test('a customer cannot log in to the admin, and gets no session', async () => {
  const login = await logIn(CUSTOMER, 'admin')
  assert.equal(login.status, 403)
  assert.equal(login.setCookie, null)
  assert.deepEqual(await Session.where((s) => s.userId.gt(0)).all(), [])
})

test('every admin path answers 401 to a visitor and 403 to a customer', async () => {
  const customer = (await logIn(CUSTOMER)).session
  for (const path of ['/api/admin', '/api/admin/orders', '/api/admin/no/such/path', '/API/Admin/orders']) {
    for (const method of ['GET', 'POST', 'DELETE']) {
      assert.equal((await api.request(path, { method })).status, 401)
      assert.equal((await api.request(path, { method, session: customer })).status, 403)
    }
  }
  assert.equal((await admin((await logIn(ADMIN, 'admin')).session)).status, 404)
})

test('after logging out the old cookie no longer works', async () => {
  const { session } = await logIn(ADMIN)
  const logout = await api.request('/api/auth/logout', { method: 'POST', session })
  assert.equal(logout.status, 204)
  assert.match(logout.setCookie ?? '', /^session=;/)
  assert.equal((await me(session)).status, 401)
})

test('logging out without a session is fine', async () => {
  assert.equal((await api.request('/api/auth/logout', { method: 'POST' })).status, 204)
})

test('an expired session does not work, and the next login removes it', async () => {
  const { session } = await logIn(ADMIN)
  await Session.where((s) => s.userId.gt(0)).updateAndCount({ expiresAt: new Date(Date.now() - 1000) })
  assert.equal((await me(session)).status, 401)
  await logIn(ADMIN)
  assert.equal((await Session.where((s) => s.userId.gt(0)).all()).length, 1)
})

test('losing the admin role counts from the next request', async () => {
  const { session } = await logIn(ADMIN, 'admin')
  assert.equal((await admin(session)).status, 404)
  await User.where({ email: ADMIN }).updateAndCount({ role: 'customer' })
  assert.equal((await admin(session)).status, 403)
})

test('the 11th wrong password is refused, but only for that email and address', async () => {
  const ip = '192.0.2.1'
  const wrong = await Promise.all(Array.from({ length: 11 }, () => logIn(ADMIN, 'admin', 'wrong password', ip)))
  assert.equal(wrong.filter((r) => r.status === 401).length, 10)
  assert.equal(wrong.filter((r) => r.status === 429).length, 1)

  assert.equal((await logIn(ADMIN, 'admin', PASSWORD, ip)).status, 429)
  assert.equal((await logIn(CUSTOMER, 'store', PASSWORD, ip)).status, 200)
  assert.equal((await logIn(ADMIN, 'admin', PASSWORD, '192.0.2.2')).status, 200)
})

test('a visitor cannot choose the address the limit counts', async () => {
  // Caddy drops what the visitor sent, but even if it did not, only the last two count.
  const attempts = await Promise.all(
    Array.from({ length: 11 }, (_, i) => logIn(ADMIN, 'admin', 'wrong password', `10.0.0.${i}, 192.0.2.9`)),
  )
  assert.equal(attempts.filter((r) => r.status === 429).length, 1)
})

test('a correct password clears the wrong ones before it', async () => {
  const ip = '192.0.2.3'
  for (let round = 0; round < 2; round++) {
    for (let i = 0; i < 9; i++) await logIn(ADMIN, 'admin', 'wrong password', ip)
    assert.equal((await logIn(ADMIN, 'admin', PASSWORD, ip)).status, 200)
  }
})

test('a request in the wrong shape is refused', async () => {
  for (const body of [{}, { email: ADMIN, password: PASSWORD }, { email: 1, password: {}, app: 'admin' }, { email: 'a\0@example.com', password: PASSWORD, app: 'store' }]) {
    const response = await api.request('/api/auth/login', { method: 'POST', body })
    assert.equal(response.status, 400)
    assert.equal(response.body.error.code, 'INVALID_REQUEST')
  }
})

test('no password or token is stored or returned as it is', async () => {
  const { session, body } = await logIn(ADMIN)
  const stored = JSON.stringify([
    await User.where((u) => u.id.gt(0)).all(),
    await Session.where((s) => s.userId.gt(0)).all(),
  ])
  assert(session && !stored.includes(session) && !stored.includes(PASSWORD))
  assert(!JSON.stringify(body).includes('password') && !JSON.stringify(body).includes(session))
})

test('a session lasts 30 days in the database too', async () => {
  await logIn(ADMIN)
  const session = await Session.where((s) => s.userId.gt(0)).first()
  const days = (session!.expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000)
  assert(days > 29.99 && days <= 30)
})

test('in production the cookie is only sent over HTTPS', () => {
  const script = `
    const { setSessionCookie } = await import('./src/middleware/session.ts')
    setSessionCookie({ cookie: (_name, _value, options) => console.log(options.secure) }, 'token')
    process.exit()`
  const env = { ...process.env, NODE_ENV: 'production' }
  const output = execFileSync(process.execPath, ['--input-type=module', '-e', script], { env })
  assert.equal(output.toString().trim(), 'true')
})

test('an unknown email takes as long as a wrong password', async () => {
  // Real accounts have the full bcrypt cost, unlike the ones the other tests use.
  await createAdmin({ name: 'مدير', email: 'slow@example.com', password: 'a new password' })
  const time = async (email: string) => {
    const start = performance.now()
    await logIn(email, 'admin', 'wrong password')
    return performance.now() - start
  }
  assert((await time('nobody@example.com')) > (await time('slow@example.com')) / 3)
})

test('a login under way while the password changes does not get in', async () => {
  await createAdmin({ name: 'مدير', email: 'race@example.com', password: 'the old password' })
  const input = { email: 'race@example.com', password: 'the old password', app: 'admin', ip: 'race' } as const
  const [reset, ...logins] = await Promise.allSettled([
    createAdmin({ name: 'مدير', email: 'race@example.com', password: 'the new password' }),
    ...Array.from({ length: 5 }, () => logInDirectly(input)),
  ])
  assert.equal(reset.status, 'fulfilled')
  for (const login of logins) {
    if (login.status === 'fulfilled') assert.equal((await me(login.value.token)).status, 401)
  }
})

test('createAdmin refuses emails that could not log in', async () => {
  for (const email of ['owner', 'a b@example.com', '\u200fowner@example.com', `${'a'.repeat(250)}@example.com`]) {
    await assert.rejects(createAdmin({ name: 'مدير', email, password: PASSWORD }), { code: 'INVALID_REQUEST' })
  }
})

test('createAdmin adds an admin who can log in', async () => {
  await createAdmin({ name: 'صاحب المحل', email: ' New@Example.com ', password: 'a new password' })
  assert.equal((await logIn('new@example.com', 'admin', 'a new password')).status, 200)
  const user = await User.where({ email: 'new@example.com' }).first()
  assert.match(user!.passwordHash, /^\$2b\$12\$/)
})

test('createAdmin for an existing email changes the password and logs it out everywhere', async () => {
  const { session } = await logIn(CUSTOMER)
  await createAdmin({ name: 'مدير', email: CUSTOMER, password: 'a new password' })
  assert.equal((await me(session)).status, 401)
  assert.equal((await logIn(CUSTOMER, 'admin')).status, 401)
  assert.equal((await logIn(CUSTOMER, 'admin', 'a new password')).status, 200)
})

test('createAdmin refuses a password that is too short or too long', async () => {
  const create = (password: string) => createAdmin({ name: 'مدير', email: 'x@example.com', password })
  // 37 Arabic letters are 74 bytes.
  for (const password of ['1234567', 'a'.repeat(73), 'ب'.repeat(37)]) {
    await assert.rejects(create(password), { code: 'INVALID_REQUEST' })
  }
  assert.equal(await User.where({ email: 'x@example.com' }).first(), null)
  await create('12345678')
  await create('a'.repeat(72))
  assert.equal((await logIn('x@example.com', 'admin', `${'a'.repeat(72)}b`)).status, 401)
})
