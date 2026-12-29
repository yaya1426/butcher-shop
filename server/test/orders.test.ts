import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { after, before, beforeEach, test } from 'node:test'
import { db } from '../src/data/db.ts'
import { startApi } from './helpers/api.ts'
import { emptyDatabase } from './helpers/database.ts'
import { addProduct } from './helpers/products.ts'
import { sessionFor } from './helpers/session.ts'
import { addUser } from './helpers/users.ts'

const { Product, StockMovement, StoreSettings, DeliveryArea, Order } = db.orm.public
const FEE = 5000

let api: Awaited<ReturnType<typeof startApi>>
let admin: string, customer: string, other: string
let adminId: number, areaId: number
let mince: number, steak: number

before(async () => {
  api = await startApi()
})

beforeEach(async () => {
  await emptyDatabase()
  const owner = await addUser('owner@example.com', 'admin')
  adminId = owner.id
  admin = await sessionFor(owner)
  customer = await sessionFor(await addUser('customer@example.com', 'customer'))
  other = await sessionFor(await addUser('other@example.com', 'customer'))
  mince = await stocked('مفروم', 40_000, 10_000)
  steak = await stocked('ستيك', 70_000, 10_000)
  areaId = (await DeliveryArea.create({ name: 'المعادي' })).id
  await StoreSettings.create({ id: 1, deliveryFeePiasters: FEE, contactPhone: '19000', ordersOpen: true })
})

after(async () => {
  api.close()
  await db.close()
})

async function stocked(variant: string, pricePerKgPiasters: number, grams: number) {
  const { id } = await addProduct('أنجس', variant, { pricePerKgPiasters, stockGrams: grams })
  await StockMovement.create({ productId: id, userId: adminId, changeGrams: grams, reason: 'restock' })
  return id
}

type Line = [productId: number, weightGrams: number]
const lines = (...items: Line[]) => items.map(([productId, weightGrams]) => ({ productId, weightGrams }))

function place(items: Line[], more: object = {}, session: string | undefined = customer) {
  return api.request('/api/orders', {
    method: 'POST',
    session,
    body: {
      requestId: randomUUID(),
      items: lines(...items),
      contactPhone: '01012345678',
      deliveryAreaId: areaId,
      deliveryAddress: 'شارع 9',
      ...more,
    },
  })
}

const placed = async (...items: Line[]) => (await place(items)).body.order
const asAdmin = (method: string, path: string, body?: object) =>
  api.request(`/api/admin/orders/${path}`, { method, body, session: admin })
const weigh = (order: any, index: number, weightGrams: number) =>
  asAdmin('PUT', `${order.id}/items/${order.items[index].id}/weight`, { weightGrams })
const move = (order: any, status: string) => asAdmin('PUT', `${order.id}/status`, { status })
const cancel = (order: any, session = customer) =>
  api.request(`/api/orders/${order.id}/cancel`, { method: 'POST', session })
const codeOf = (answer: { body: any }) => answer.body?.error?.code

/** Also checks the rule that holds after everything: the movements add up to the stock. */
async function stockOf(productId: number) {
  const { stockGrams } = (await Product.where({ id: productId }).first())!
  const movements = await StockMovement.where({ productId }).all()
  assert.equal(movements.reduce((sum, m) => sum + m.changeGrams, 0), stockGrams)
  return stockGrams
}

test('an order takes the stock and adds the delivery to the total', async () => {
  const { status, body } = await place([[mince, 1250], [steak, 1000]], { notes: ' من غير دهن ' })
  assert.equal(status, 201)
  const { order } = body
  assert.deepEqual([order.status, order.notes, order.isTotalFinal], ['new', 'من غير دهن', false])
  assert.deepEqual(order.items.map((i: any) => i.lineTotalPiasters), [50_000, 70_000])
  assert.equal(order.totalPiasters, 50_000 + 70_000 + FEE)
  assert.deepEqual([await stockOf(mince), await stockOf(steak)], [8750, 9000])
})

test('a price in the request is ignored', async () => {
  const items = [{ productId: mince, weightGrams: 1000, pricePerKgPiasters: 1 }]
  const { order } = (await place([], { items, totalPiasters: 1 })).body
  assert.equal(order.totalPiasters, 40_000 + FEE)
})

test('weights and carts that break the rules are refused', async () => {
  for (const grams of [0, 300, -250, 249, 250.5]) {
    assert.equal(codeOf(await place([[mince, grams]])), 'INVALID_REQUEST')
  }
  assert.equal(codeOf(await place([])), 'INVALID_REQUEST')
  assert.equal(codeOf(await place([[mince, 250], [mince, 250]])), 'INVALID_REQUEST')
  assert.equal(await stockOf(mince), 10_000)
})

test('of two for the last kilo, one gets it', async () => {
  const last = await stocked('كباب', 40_000, 1000)
  const answers = await Promise.all([place([[last, 1000]]), place([[last, 1000]], {}, other)])
  assert.deepEqual(answers.map((a) => a.status).toSorted((a, b) => a - b), [201, 409])
  assert.equal(await stockOf(last), 0)
})

test('one product that is short refuses the whole order, by name', async () => {
  const answer = await place([[mince, 1000], [steak, 10_250]])
  assert.equal(codeOf(answer), 'OUT_OF_STOCK')
  assert.match(answer.body.error.message, /ستيك/)
  assert.deepEqual([await stockOf(mince), await stockOf(steak)], [10_000, 10_000])
  assert.equal((await Order.all()).length, 0)
})

test('the same request sent twice makes one order, also when it takes the last of the stock', async () => {
  const requestId = randomUUID()
  const send = () => place([[mince, 10_000]], { requestId })
  const answers = await Promise.all([send(), send(), send()])
  answers.push(await send())
  const ids = new Set(answers.map((a) => a.body.order?.id))
  assert.equal(ids.size, 1)
  assert(!ids.has(undefined))
  assert.equal(await stockOf(mince), 0)
  assert.equal(codeOf(await place([[steak, 250]], { requestId }, other)), 'INVALID_REQUEST')
})

test('sending an order again with other details does not pass for the first one', async () => {
  const requestId = randomUUID()
  await place([[mince, 250]], { requestId })
  assert.equal((await place([[mince, 250]], { requestId })).status, 201)
  for (const changes of [{ deliveryAddress: 'شارع 10' }, { notes: 'x' }, { contactPhone: '01112345678' }]) {
    assert.equal(codeOf(await place([[mince, 250]], { requestId, ...changes })), 'ALREADY_EXISTS')
  }
  assert.equal(codeOf(await place([[mince, 500]], { requestId })), 'ALREADY_EXISTS')
  assert.equal((await Order.all()).length, 1)
  assert.equal(await stockOf(mince), 9750)
})

test('a total that is too large to store is refused', async () => {
  const gold = await stocked('ذهب', 1_000_000_000, 10_000)
  assert.equal(codeOf(await place([[gold, 2500]])), 'INVALID_REQUEST')
  const order = await placed([gold, 1000])
  await move(order, 'preparing')
  assert.equal(codeOf(await weigh(order, 0, 3000)), 'INVALID_REQUEST')
  assert.equal(await stockOf(gold), 9000)
})

test('of two moves at the same moment, one happens', async () => {
  const order = await placed([mince, 250])
  const answers = await Promise.all([move(order, 'preparing'), move(order, 'preparing')])
  assert.deepEqual(answers.map((a) => a.status).toSorted((a, b) => a - b), [200, 409])
})

test('orders for the same products in opposite order do not block each other', async () => {
  const answers = await Promise.all(
    Array.from({ length: 8 }, (_, i) =>
      place(i % 2 ? [[mince, 250], [steak, 250]] : [[steak, 250], [mince, 250]]),
    ),
  )
  assert(answers.every((a) => a.status === 201))
  assert.deepEqual([await stockOf(mince), await stockOf(steak)], [8000, 8000])
})

test('a hidden product, a removed area and bad details are refused', async () => {
  await Product.where({ id: steak }).updateAndCount({ isActive: false })
  assert.equal(codeOf(await place([[steak, 250]])), 'OUT_OF_STOCK')
  assert.equal(codeOf(await place([[mince, 250]], { deliveryAreaId: 999_999 })), 'NOT_FOUND')
  assert.equal(codeOf(await place([[mince, 250]], { deliveryAddress: '  ' })), 'INVALID_REQUEST')
  assert.equal(codeOf(await place([[mince, 250]], { contactPhone: '0223456789' })), 'INVALID_REQUEST')
  assert.equal(await stockOf(mince), 10_000)
})

test('nothing can be ordered while ordering is closed', async () => {
  await StoreSettings.where({ id: 1 }).updateAndCount({ ordersOpen: false })
  assert.equal(codeOf(await place([[mince, 250]])), 'ORDERS_CLOSED')
  await StoreSettings.where({ id: 1 }).deleteAndCount()
  assert.equal(codeOf(await place([[mince, 250]])), 'ORDERS_CLOSED')
})

test('later changes of price, fee or area leave the order as it was', async () => {
  const order = await placed([mince, 1000])
  await Product.where({ id: mince }).updateAndCount({ pricePerKgPiasters: 1 })
  await StoreSettings.where({ id: 1 }).updateAndCount({ deliveryFeePiasters: 0 })
  await DeliveryArea.where({ id: areaId }).deleteAndCount()
  const { body } = await api.request(`/api/orders/${order.id}`, { session: customer })
  assert.deepEqual(body.order, order)
})

test('customers only reach their own orders', async () => {
  const order = await placed([mince, 250])
  assert.equal((await api.request(`/api/orders/${order.id}`, { session: other })).status, 404)
  assert.equal((await cancel(order, other)).status, 404)
  assert.equal((await api.request('/api/orders', { session: other })).body.orders.length, 0)
  const mine = (await api.request('/api/orders', { session: customer })).body
  assert.deepEqual(mine.orders.map((o: any) => o.id), [order.id])
  assert.equal(await stockOf(mince), 9750)
})

test('cancelling a new order returns the stock once', async () => {
  const order = await placed([mince, 1000], [steak, 500])
  const answers = await Promise.all([cancel(order), cancel(order), cancel(order)])
  assert.equal(answers.filter((a) => a.status === 200).length, 1)
  assert.deepEqual([await stockOf(mince), await stockOf(steak)], [10_000, 10_000])
})

test('a customer cannot cancel once the shop has started', async () => {
  const order = await placed([mince, 1000])
  await move(order, 'preparing')
  assert.equal(codeOf(await cancel(order)), 'ORDER_CHANGED')
  assert.equal(await stockOf(mince), 9000)
})

test('the actual weight sets the price and moves the difference in stock', async () => {
  const order = await placed([mince, 1250])
  await move(order, 'preparing')
  const more = (await weigh(order, 0, 1300)).body.order
  assert.deepEqual([more.totalPiasters, more.isTotalFinal], [52_000 + FEE, true])
  assert.equal(await stockOf(mince), 8700)
  await weigh(order, 0, 1280)
  assert.equal(await stockOf(mince), 8720)
  const less = (await weigh(order, 0, 1200)).body.order
  assert.equal(less.totalPiasters, 48_000 + FEE)
  assert.equal(less.items[0].orderedWeightGrams, 1250)
  assert.equal(await stockOf(mince), 8800)
})

test('a weight the stock cannot cover is refused and changes nothing', async () => {
  const order = await placed([mince, 1000])
  await move(order, 'preparing')
  assert.equal(codeOf(await weigh(order, 0, 10_001)), 'OUT_OF_STOCK')
  assert.equal(await stockOf(mince), 9000)
  assert.deepEqual((await asAdmin('GET', `${order.id}`)).body.order.totalPiasters, order.totalPiasters)
})

test('weights are only recorded while preparing, and above zero', async () => {
  const order = await placed([mince, 1000])
  assert.equal(codeOf(await weigh(order, 0, 1000)), 'ORDER_CHANGED')
  await move(order, 'preparing')
  for (const grams of [0, -5, 1.5]) assert.equal(codeOf(await weigh(order, 0, grams)), 'INVALID_REQUEST')
  await weigh(order, 0, 1000)
  await move(order, 'out_for_delivery')
  assert.equal(codeOf(await weigh(order, 0, 900)), 'ORDER_CHANGED')
})

test('the weight of an item in another order is out of reach', async () => {
  const [first, second] = [await placed([mince, 250]), await placed([mince, 250])]
  await move(first, 'preparing')
  assert.equal(codeOf(await weigh({ id: first.id, items: second.items }, 0, 100)), 'NOT_FOUND')
})

test('an order leaves only when everything is weighed', async () => {
  const order = await placed([mince, 1000], [steak, 500])
  await move(order, 'preparing')
  await weigh(order, 0, 1000)
  assert.equal(codeOf(await move(order, 'out_for_delivery')), 'NOT_WEIGHED')
  assert.equal((await asAdmin('GET', `${order.id}`)).body.order.status, 'preparing')
  await weigh(order, 1, 510)
  assert.equal((await move(order, 'out_for_delivery')).status, 200)
})

test('the status only moves along its path', async () => {
  const order = await placed([mince, 1000])
  for (const status of ['out_for_delivery', 'delivered']) {
    assert.equal(codeOf(await move(order, status)), 'ORDER_CHANGED')
  }
  await move(order, 'preparing')
  await weigh(order, 0, 1000)
  await move(order, 'out_for_delivery')
  assert.equal(codeOf(await move(order, 'preparing')), 'ORDER_CHANGED')
  assert.equal((await move(order, 'delivered')).body.order.status, 'delivered')
  assert.equal(codeOf(await asAdmin('POST', `${order.id}/cancel`)), 'ORDER_CHANGED')
  assert.equal(codeOf(await move(order, 'new')), 'INVALID_REQUEST')
  assert.equal(await stockOf(mince), 9000)
})

test('the shop can cancel until delivery, and gets back what was really taken', async () => {
  const order = await placed([mince, 1000])
  await move(order, 'preparing')
  await weigh(order, 0, 1100)
  await move(order, 'out_for_delivery')
  assert.equal((await asAdmin('POST', `${order.id}/cancel`)).body.order.status, 'cancelled')
  assert.equal(await stockOf(mince), 10_000)
})

test('weighing and cancelling at the same moment keep the stock right', async () => {
  for (let i = 0; i < 5; i++) {
    const order = await placed([mince, 1000])
    await move(order, 'preparing')
    await Promise.all([weigh(order, 0, 1300), asAdmin('POST', `${order.id}/cancel`), weigh(order, 0, 800)])
    assert.equal(await stockOf(mince), 10_000)
  }
})

test('the admin lists orders by status', async () => {
  const [first, second] = [await placed([mince, 250]), await placed([mince, 250])]
  await move(first, 'preparing')
  const list = async (query: string) =>
    (await api.request(`/api/admin/orders${query}`, { session: admin })).body.orders.map((o: any) => o.id)
  assert.deepEqual(await list(''), [second.id, first.id])
  assert.deepEqual(await list('?status=preparing'), [first.id])
})

test('visitors and customers are kept out', async () => {
  const order = await placed([mince, 250])
  const visitor = { method: 'POST', body: {} }
  assert.equal((await api.request('/api/orders', visitor)).status, 401)
  assert.equal((await api.request('/api/orders')).status, 401)
  assert.equal((await api.request(`/api/orders/${order.id}`)).status, 401)
  assert.equal((await api.request(`/api/orders/${order.id}/cancel`, visitor)).status, 401)
  for (const [method, path] of [
    ['GET', ''],
    ['GET', `/${order.id}`],
    ['PUT', `/${order.id}/status`],
    ['POST', `/${order.id}/cancel`],
    ['PUT', `/${order.id}/items/${order.items[0].id}/weight`],
  ] as const) {
    const body = method === 'GET' ? undefined : { status: 'preparing', weightGrams: 1 }
    const url = `/api/admin/orders${path}`
    assert.equal((await api.request(url, { method, body })).status, 401)
    assert.equal((await api.request(url, { method, body, session: customer })).status, 403)
  }
  assert.equal(await stockOf(mince), 9750)
})
