import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { db } from '../src/data/db.ts'
import { startApi } from './helpers/api.ts'
import { emptyDatabase } from './helpers/database.ts'
import { addProduct } from './helpers/products.ts'
import { sessionFor } from './helpers/session.ts'
import { addUser } from './helpers/users.ts'

let api: Awaited<ReturnType<typeof startApi>>
let admin: string, customer: string
let productId: number

before(async () => {
  api = await startApi()
})

beforeEach(async () => {
  await emptyDatabase()
  admin = await sessionFor(await addUser('owner@example.com', 'admin'))
  customer = await sessionFor(await addUser('customer@example.com', 'customer'))
  productId = (await addProduct('أنجس', 'مفروم')).id
})

after(async () => {
  api.close()
  await db.close()
})

function record(body: object, session = admin) {
  return api.request('/api/admin/stock-movements', {
    method: 'POST',
    body: { productId, ...body },
    session,
  })
}

function history(more = '') {
  return api.request(`/api/admin/stock-movements?productId=${productId}${more}`, { session: admin })
}

/** Also checks the rule that holds after everything: the movements add up to the stock. */
async function getStock() {
  const { stockGrams } = (await db.orm.public.Product.where({ id: productId }).first())!
  const movements = await db.orm.public.StockMovement.where({ productId }).all()
  assert.equal(movements.reduce((sum, m) => sum + m.changeGrams, 0), stockGrams)
  return stockGrams
}

const codeOf = (answer: { body: any }) => answer.body?.error?.code

test('a delivery adds to the stock and is in the history with who recorded it', async () => {
  const { status, body } = await record({ reason: 'restock', grams: 20_000 })
  assert.deepEqual([status, body], [201, { changeGrams: 20_000, stockGrams: 20_000 }])
  assert.equal(await getStock(), 20_000)
  const { movements, nextBefore } = (await history()).body
  assert.equal(nextBefore, null)
  assert.equal(movements.length, 1)
  assert.deepEqual([movements[0].reason, movements[0].changeGrams], ['restock', 20_000])
  assert(movements[0].userName)
  assert(Math.abs(Date.now() - Date.parse(movements[0].createdAt)) < 10_000)
})

test('waste is deducted, but never more than there is', async () => {
  await record({ reason: 'restock', grams: 1000 })
  assert.equal(codeOf(await record({ reason: 'waste', grams: 1001 })), 'NOT_ENOUGH_STOCK')
  assert.equal(await getStock(), 1000)
  assert.equal((await record({ reason: 'waste', grams: 1000 })).status, 201)
  assert.equal(await getStock(), 0)
})

test('a correction records the difference', async () => {
  await record({ reason: 'restock', grams: 20_000 })
  const { body } = await record({ reason: 'correction', countedGrams: 18_500, shownGrams: 20_000 })
  assert.deepEqual(body, { changeGrams: -1500, stockGrams: 18_500 })
  await record({ reason: 'correction', countedGrams: 0, shownGrams: 18_500 })
  assert.equal(await getStock(), 0)
})

test('a correction without a difference records nothing', async () => {
  await record({ reason: 'restock', grams: 5000 })
  const { body } = await record({ reason: 'correction', countedGrams: 5000, shownGrams: 5000 })
  assert.equal(body.changeGrams, 0)
  assert.equal((await history()).body.movements.length, 1)
})

test('a correction is refused when the stock changed after it was shown', async () => {
  await record({ reason: 'restock', grams: 5000 })
  const answer = await record({ reason: 'correction', countedGrams: 4000, shownGrams: 3000 })
  assert.deepEqual([answer.status, codeOf(answer)], [409, 'STOCK_CHANGED'])
  assert.match(answer.body.error.message, /5 كيلو/)
  assert.equal(await getStock(), 5000)
})

test('of two at the same moment, only what the stock covers goes through', async () => {
  await record({ reason: 'restock', grams: 1000 })
  const answers = await Promise.all([1, 2, 3].map(() => record({ reason: 'waste', grams: 700 })))
  assert.equal(answers.filter((a) => a.status === 201).length, 1)
  assert.equal(await getStock(), 300)
})

test('weights that make no sense are refused', async () => {
  for (const grams of [0, -5, 1.5, '100', 1_000_001]) {
    for (const reason of ['restock', 'waste']) {
      assert.equal(codeOf(await record({ reason, grams })), 'INVALID_REQUEST')
    }
  }
  const negative = await record({ reason: 'correction', countedGrams: -1, shownGrams: 0 })
  assert.equal(codeOf(negative), 'INVALID_REQUEST')
  assert.equal(await getStock(), 0)
})

test('the reasons that belong to orders are refused', async () => {
  for (const reason of ['sale', 'weight_adjustment', 'order_cancelled', 'gift']) {
    assert.equal(codeOf(await record({ reason, grams: 100 })), 'INVALID_REQUEST')
  }
})

test('a product that does not exist has no stock to change', async () => {
  for (const change of [
    { reason: 'restock', grams: 1 },
    { reason: 'waste', grams: 1 },
    { reason: 'correction', countedGrams: 1, shownGrams: 0 },
  ]) {
    assert.equal(codeOf(await record({ ...change, productId: 999_999 })), 'NOT_FOUND')
  }
})

test('the history comes in pages, newest first', async () => {
  const userId = (await db.orm.public.User.first())!.id
  const reason = 'restock'
  await db.orm.public.StockMovement.createAll(
    Array.from({ length: 51 }, (_, i) => ({ productId, userId, reason, changeGrams: i + 1 })),
  )
  const first = (await history()).body
  assert.equal(first.movements.length, 50)
  assert.equal(first.movements[0].changeGrams, 51)
  const second = (await history(`&before=${first.nextBefore}`)).body
  assert.deepEqual([second.movements.map((m: any) => m.changeGrams), second.nextBefore], [[1], null])
})

test('visitors and customers are kept out', async () => {
  const body = { productId, reason: 'restock', grams: 1 }
  const path = '/api/admin/stock-movements'
  assert.equal((await api.request(path, { method: 'POST', body })).status, 401)
  assert.equal((await record({ reason: 'restock', grams: 1 }, customer)).status, 403)
  assert.equal((await api.request(`${path}?productId=${productId}`)).status, 401)
  assert.equal(await getStock(), 0)
})
