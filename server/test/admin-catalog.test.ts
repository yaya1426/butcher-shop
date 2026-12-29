import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { db } from '../src/data/db.ts'
import { startApi } from './helpers/api.ts'
import { emptyDatabase } from './helpers/database.ts'
import { sessionFor } from './helpers/session.ts'
import { addUser } from './helpers/users.ts'

let api: Awaited<ReturnType<typeof startApi>>
let admin: string, customer: string
let angus: number, mince: number

before(async () => {
  api = await startApi()
})

beforeEach(async () => {
  await emptyDatabase()
  admin = await sessionFor(await addUser('owner@example.com', 'admin'))
  customer = await sessionFor(await addUser('customer@example.com', 'customer'))
  angus = (await send('POST', '/categories', { name: 'أنجس', sortOrder: 1 })).body.category.id
  mince = (await send('POST', '/variants', { name: 'مفروم', sortOrder: 1 })).body.variant.id
})

after(async () => {
  api.close()
  await db.close()
})

function send(method: string, path: string, body?: unknown, session: string | undefined = admin) {
  return api.request(`/api/admin${path}`, { method, body, session })
}

const addMince = (more: object = {}) =>
  send('POST', '/products', { categoryId: angus, variantId: mince, pricePerKgPiasters: 40_000, ...more })

function assertError(answer: { status: number; body: any }, status: number, code: string) {
  assert.deepEqual([answer.status, answer.body?.error?.code], [status, code])
}

test('a new product is visible, has its price in piasters and starts without stock', async () => {
  const { status, body } = await addMince({ description: '  طازة  ' })
  assert.equal(status, 201)
  const { category, variant, ...product } = body.product
  assert.deepEqual([category.name, variant.name], ['أنجس', 'مفروم'])
  assert.deepEqual(
    [product.pricePerKgPiasters, product.stockGrams, product.isActive, product.description],
    [40_000, 0, true, 'طازة'],
  )
})

test('stock cannot be set together with the product', async () => {
  const { id } = (await addMince({ stockGrams: 5000 })).body.product
  await send('PATCH', `/products/${id}`, { isActive: true, stockGrams: 5000 })
  assert.equal((await send('GET', `/products/${id}`)).body.product.stockGrams, 0)
})

test('the same combination cannot be added twice, even at the same moment', async () => {
  const answers = await Promise.all([addMince(), addMince(), addMince()])
  assert.equal(answers.filter((a) => a.status === 201).length, 1)
  for (const answer of answers.filter((a) => a.status !== 201)) assertError(answer, 409, 'ALREADY_EXISTS')
})

test('a name cannot be repeated by adding spaces', async () => {
  for (const name of ['أنجس', '  أنجس ', '\tأنجس\n', '\u200fأنجس\u200b']) {
    assertError(await send('POST', '/categories', { name, sortOrder: 0 }), 409, 'ALREADY_EXISTS')
  }
  await send('POST', '/variants', { name: 'كباب حلة', sortOrder: 0 })
  assertError(await send('POST', '/variants', { name: 'كباب   حلة', sortOrder: 0 }), 409, 'ALREADY_EXISTS')
})

test('a name can be changed, but not to one that is taken or empty', async () => {
  const wagyu = (await send('POST', '/categories', { name: 'واجيو', sortOrder: 0 })).body.category.id
  const rename = (id: number, name: string) => send('PUT', `/categories/${id}`, { name, sortOrder: 5 })
  assertError(await rename(wagyu, 'أنجس'), 409, 'ALREADY_EXISTS')
  assertError(await rename(wagyu, '  '), 400, 'INVALID_REQUEST')
  assertError(await rename(wagyu, '\u200b'), 400, 'INVALID_REQUEST')
  assertError(await rename(999_999, 'جديد'), 404, 'NOT_FOUND')
  await rename(wagyu, 'واجيو ياباني')
  const { categories } = (await send('GET', '/categories')).body
  assert.deepEqual(categories.at(-1), { id: wagyu, name: 'واجيو ياباني', sortOrder: 5 })
})

test('prices that make no sense are refused, for new and existing products', async () => {
  const { id } = (await addMince()).body.product
  for (const pricePerKgPiasters of [0, -1, 100.5, '40000', null, 10_000_001]) {
    assertError(await addMince({ pricePerKgPiasters }), 400, 'INVALID_REQUEST')
    assertError(await send('PATCH', `/products/${id}`, { pricePerKgPiasters }), 400, 'INVALID_REQUEST')
  }
  assert.equal((await send('GET', `/products/${id}`)).body.product.pricePerKgPiasters, 40_000)
})

test('a category or variant in use stays; an unused one can be deleted', async () => {
  await addMince()
  assertError(await send('DELETE', `/categories/${angus}`), 409, 'IN_USE')
  assertError(await send('DELETE', `/variants/${mince}`), 409, 'IN_USE')
  const spare = (await send('POST', '/variants', { name: 'ستيك', sortOrder: 0 })).body.variant.id
  assert.equal((await send('DELETE', `/variants/${spare}`)).status, 204)
  assertError(await send('DELETE', `/variants/${spare}`), 404, 'NOT_FOUND')
})

test('a product is hidden and shown, and cannot be deleted', async () => {
  const { id } = (await addMince()).body.product
  for (const isActive of [false, true]) {
    await send('PATCH', `/products/${id}`, { isActive })
    assert.equal((await send('GET', `/products/${id}`)).body.product.isActive, isActive)
  }
  assertError(await send('DELETE', `/products/${id}`), 404, 'NOT_FOUND')
})

test('changing one thing leaves the rest', async () => {
  const { id } = (await addMince({ description: 'طازة' })).body.product
  const { product } = (await send('PATCH', `/products/${id}`, { pricePerKgPiasters: 45_050 })).body
  assert.deepEqual([product.pricePerKgPiasters, product.description, product.isActive], [45_050, 'طازة', true])
  assertError(await send('PATCH', `/products/${id}`, {}), 400, 'INVALID_REQUEST')
})

test('products and parts that do not exist are reported as such', async () => {
  assertError(await addMince({ variantId: 999_999 }), 404, 'NOT_FOUND')
  assertError(await send('PATCH', '/products/999999', { isActive: false }), 404, 'NOT_FOUND')
  assertError(await send('GET', '/products/abc'), 400, 'INVALID_REQUEST')
})

test('products come in the order of their category, then their variant', async () => {
  const wagyu = (await send('POST', '/categories', { name: 'واجيو', sortOrder: 0 })).body.category.id
  const steak = (await send('POST', '/variants', { name: 'ستيك', sortOrder: 0 })).body.variant.id
  await addMince()
  await addMince({ variantId: steak })
  await addMince({ categoryId: wagyu })
  const { products } = (await send('GET', '/products')).body
  assert.deepEqual(
    products.map((p: any) => `${p.category.name} ${p.variant.name}`),
    ['واجيو مفروم', 'أنجس ستيك', 'أنجس مفروم'],
  )
})

test('changing a variant leaves the categories alone', async () => {
  const variant = { name: 'مفروم ناعم', sortOrder: 3 }
  assert.equal((await send('PUT', `/variants/${mince}`, variant)).status, 200)
  assert.deepEqual((await send('GET', '/variants')).body.variants, [{ id: mince, ...variant }])
  assert.equal((await send('GET', '/categories')).body.categories[0].name, 'أنجس')
})

test('visitors and customers are kept out', async () => {
  const { id } = (await addMince()).body.product
  const endpoints: [string, string][] = [
    ...['/categories', '/variants', '/products'].flatMap((path): [string, string][] => [
      ['GET', path],
      ['POST', path],
    ]),
    ...[`/categories/${angus}`, `/variants/${mince}`].flatMap((path): [string, string][] => [
      ['PUT', path],
      ['DELETE', path],
    ]),
    ['GET', `/products/${id}`],
    ['PATCH', `/products/${id}`],
  ]
  for (const [method, path] of endpoints) {
    const body = method === 'GET' ? undefined : { name: 'x', sortOrder: 0, isActive: false }
    assertError(await api.request(`/api/admin${path}`, { method, body }), 401, 'NOT_LOGGED_IN')
    assertError(await send(method, path, body, customer), 403, 'NOT_ALLOWED')
  }
})
