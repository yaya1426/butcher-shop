import assert from 'node:assert/strict'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach, test } from 'node:test'
import sharp from 'sharp'
import { emptyDatabase } from './helpers/database.ts'
import { addProduct } from './helpers/products.ts'
import { sessionFor } from './helpers/session.ts'
import { addUser } from './helpers/users.ts'

// The app reads the folder when it starts.
const folder = await mkdtemp(join(tmpdir(), 'images-'))
process.env.IMAGES_DIR = folder
const { db } = await import('../src/data/db.ts')
const { startApi } = await import('./helpers/api.ts')
const { prepareDemo } = await import('../src/services/demo.service.ts')

let api: Awaited<ReturnType<typeof startApi>>
let admin: string, customer: string

before(async () => {
  api = await startApi()
})

beforeEach(async () => {
  await emptyDatabase()
  admin = await sessionFor(await addUser('owner@example.com', 'admin'))
  customer = await sessionFor(await addUser('customer@example.com', 'customer'))
})

after(async () => {
  api.close()
  await db.close()
  await rm(folder, { recursive: true })
})

const get = async (path: string) => (await api.request(path)).body
const codeOf = (answer: { body: any }) => answer.body?.error?.code

test('the store shows what can be ordered, not the stock or hidden products', async () => {
  const { id } = await addProduct('أنجس', 'مفروم', { stockGrams: 1400 })
  const hidden = await addProduct('أنجس', 'ستيك', { isActive: false })
  const { products } = await get('/api/products')
  assert.deepEqual(products.map((p: any) => [p.id, p.availableGrams]), [[id, 1250]])
  assert(!JSON.stringify(products).includes('stockGrams'))
  assert.equal((await api.request(`/api/products/${hidden.id}`)).status, 404)
})

test('less than the smallest order counts as nothing', async () => {
  const { id } = await addProduct('أنجس', 'مفروم', { stockGrams: 200 })
  assert.equal((await get(`/api/products/${id}`)).product.availableGrams, 0)
})

const settings = (body: object, session = admin) =>
  api.request('/api/admin/settings', { method: 'PUT', body, session })
const area = (name: string, session = admin) =>
  api.request('/api/admin/delivery-areas', { method: 'POST', body: { name }, session })

test('the shop sets its delivery, and the store shows it', async () => {
  const nothing = { deliveryFeePiasters: null, contactPhone: null, ordersOpen: false, areas: [] }
  assert.deepEqual(await get('/api/store-info'), nothing)
  const valid = { deliveryFeePiasters: 5000, contactPhone: '٠٢ ٢٣٤٥ ٦٧٨٩', ordersOpen: true }
  assert.equal(codeOf(await settings(valid)), 'INVALID_REQUEST', 'open without an area')
  const { id } = (await area('المعادي')).body.area
  assert.equal(codeOf(await area(' المعادي ')), 'ALREADY_EXISTS')
  assert.equal((await settings(valid)).status, 200)
  assert.deepEqual(await get('/api/store-info'), {
    ...valid,
    contactPhone: '0223456789',
    areas: [{ id, name: 'المعادي' }],
  })
  assert.equal(codeOf(await settings({ ...valid, deliveryFeePiasters: -1 })), 'INVALID_REQUEST')
  assert.equal(codeOf(await settings({ ...valid, contactPhone: '123' })), 'INVALID_REQUEST')
  assert.equal((await settings({ ...valid, deliveryFeePiasters: 0, contactPhone: '19000' })).status, 200)
  const remove = { method: 'DELETE', session: admin }
  assert.equal(codeOf(await api.request(`/api/admin/delivery-areas/${id}`, remove)), 'IN_USE')
  await settings({ ...valid, ordersOpen: false })
  assert.equal((await api.request(`/api/admin/delivery-areas/${id}`, remove)).status, 204)
  assert.equal((await api.request(`/api/admin/delivery-areas/${id}`, remove)).status, 404)
})

test('settings are for admins', async () => {
  assert.equal((await settings({}, customer)).status, 403)
  assert.equal((await area('x', customer)).status, 403)
  assert.equal((await api.request('/api/admin/settings')).status, 401)
  assert.equal((await api.request('/api/admin/delivery-areas', { method: 'POST', body: {} })).status, 401)
})

let visitor = 0
const register = (more: object = {}, ip = `198.51.100.${++visitor}`) =>
  api.request('/api/auth/register', {
    method: 'POST',
    ip,
    body: { name: 'منى', email: 'mona@example.com', phone: '01012345678', password: 'long enough', ...more },
  })

test('a new customer is logged in, and is never an admin', async () => {
  const { status, body, session } = await register({ email: ' Mona@Example.com ', role: 'admin' })
  assert.deepEqual([status, body.user.email, body.user.isAdmin], [201, 'mona@example.com', false])
  assert.equal((await api.request('/api/auth/me', { session })).body.user.name, 'منى')
  assert.equal((await api.request('/api/admin/orders', { session })).status, 403)
  assert.equal(codeOf(await register({ email: 'MONA@example.com' })), 'ALREADY_EXISTS')
})

test('mobile numbers are stored in one form', async () => {
  for (const [i, phone] of ['٠١٠١٢٣٤٥٦٧٨', '+20 101 234 5678', '0020-1012345678'].entries()) {
    assert.equal((await register({ email: `p${i}@example.com`, phone })).body.user.phone, '01012345678')
  }
  for (const phone of ['0101234567', '0223456789', '01312345678', '']) {
    assert.equal(codeOf(await register({ email: 'x@example.com', phone })), 'INVALID_REQUEST')
  }
})

test('details that are not usable are refused', async () => {
  for (const wrong of [{ password: 'short12' }, { password: 'ا'.repeat(37) }, { name: ' ' }, { email: 'x' }]) {
    assert.equal(codeOf(await register(wrong)), 'INVALID_REQUEST')
  }
})

test('the 21st registration in an hour from one address is refused', async () => {
  const tries = []
  for (let i = 0; i < 21; i++) tries.push(await register({ password: 'x' }, '198.18.0.1'))
  assert.deepEqual([codeOf(tries[19]!), tries[20]!.status], ['INVALID_REQUEST', 429])
})

async function upload(id: number, photo: Buffer, session: string | undefined = admin) {
  const { base } = api
  const response = await fetch(`${base}/api/admin/products/${id}/image`, {
    method: 'PUT',
    headers: { 'Content-Type': 'image/jpeg', ...(session && { Cookie: `session=${session}` }) },
    body: new Uint8Array(photo),
  })
  const body: any = await response.json()
  return { status: response.status, body }
}

test('a photo is shrunk, turned upright and stripped, and replaces the one before', async () => {
  const { id } = await addProduct('أنجس', 'مفروم')
  const photo = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: 'red' } })
    .withExif({ IFD0: { Copyright: 'secret place' } })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer()
  const first = (await upload(id, photo)).body.product.imageUrl
  const answer = await fetch(api.base + first)
  assert.match(answer.headers.get('cache-control') ?? '', /immutable/)
  const stored = await sharp(await answer.arrayBuffer()).metadata()
  assert.deepEqual([stored.format, stored.width, stored.height, stored.exif], ['webp', 800, 1200, undefined])

  assert.equal(codeOf(await upload(id, Buffer.from('not a photo'))), 'INVALID_REQUEST')
  assert.equal((await get(`/api/products/${id}`)).product.imageUrl, first)
  const second = (await upload(id, photo)).body.product.imageUrl
  assert.notEqual(second, first)
  assert.equal((await readdir(folder)).length, 1)
  await api.request(`/api/admin/products/${id}/image`, { method: 'DELETE', session: admin })
  assert.equal((await readdir(folder)).length, 0)
  assert.equal((await api.request(second)).status, 404)
})

test('photos are for admins, and nothing else on the server can be read', async () => {
  const { id } = await addProduct('أنجس', 'مفروم')
  assert.equal((await upload(id, Buffer.from('x'), customer)).status, 403)
  assert.equal((await api.request('/api/images/..%2f..%2fpackage.json')).status, 404)
  assert.equal((await api.request('/api/images/')).status, 404)
})

test('the demo opens with accounts, products and ordering, and closes with its accounts', async () => {
  process.env.DEMO_ACCOUNTS = 'true'
  await prepareDemo()
  await prepareDemo()
  const { accounts } = await get('/api/demo-accounts')
  const logIn = (account: object, app: string) =>
    api.request('/api/auth/login', { method: 'POST', body: { ...account, app } })
  const { status, session } = await logIn(accounts.admin, 'admin')
  assert.equal(status, 200)
  assert.equal((await logIn(accounts.customer, 'store')).status, 200)
  assert.equal((await logIn(accounts.customer, 'admin')).status, 403)
  assert.equal((await get('/api/products')).products.length, 9)
  assert.equal((await get('/api/store-info')).ordersOpen, true)

  delete process.env.DEMO_ACCOUNTS
  await prepareDemo()
  assert.equal((await get('/api/demo-accounts')).accounts, null)
  assert.equal((await logIn(accounts.admin, 'admin')).status, 401)
  assert.equal((await api.request('/api/admin/orders', { session })).status, 401)
})
