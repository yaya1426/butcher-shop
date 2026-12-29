import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { db } from '../src/data/db.ts'
import { emptyDatabase } from './helpers/database.ts'

const { Category, Variant, Product } = db.orm.public

const UNIQUE_VIOLATION = { sqlState: '23505' }
const CHECK_VIOLATION = { sqlState: '23514' }
const RESTRICT_VIOLATION = { sqlState: '23001' }

let angus: number, wagyu: number, mince: number, steak: number

before(async () => {
  await emptyDatabase()
  angus = (await Category.create({ name: 'أنجس' })).id
  wagyu = (await Category.create({ name: 'واجيو' })).id
  mince = (await Variant.create({ name: 'مفروم' })).id
  steak = (await Variant.create({ name: 'ستيك' })).id
})

beforeEach(async () => {
  await Product.where((product) => product.id.gt(0)).deleteAndCount()
})

after(() => db.close())

function addProduct(categoryId: number, variantId: number, stockGrams = 0) {
  return Product.create({ categoryId, variantId, stockGrams, pricePerKgPiasters: 40000 })
}

test('any category combines with any variant, each with its own stock', async () => {
  await addProduct(angus, mince, 20_000)
  await addProduct(angus, steak, 8000)
  await addProduct(wagyu, mince, 3000)

  const products = await Product.orderBy((p) => p.id.asc()).all()
  assert.deepEqual(
    products.map((p) => p.stockGrams),
    [20_000, 8000, 3000],
  )
})

test('the same combination cannot be added twice', async () => {
  await addProduct(angus, mince)
  await assert.rejects(addProduct(angus, mince), UNIQUE_VIOLATION)
})

test('category and variant names are unique', async () => {
  await assert.rejects(Category.create({ name: 'أنجس' }), UNIQUE_VIOLATION)
  await assert.rejects(Variant.create({ name: 'مفروم' }), UNIQUE_VIOLATION)
})

test('stock can reach zero but not go below it', async () => {
  const { id } = await addProduct(angus, mince, 1000)
  assert.equal(await Product.where({ id }).updateAndCount({ stockGrams: 0 }), 1)
  await assert.rejects(Product.where({ id }).updateAndCount({ stockGrams: -1 }), CHECK_VIOLATION)
  await assert.rejects(addProduct(angus, steak, -1), CHECK_VIOLATION)
})

test('the price must be above zero', async () => {
  const { id } = await addProduct(angus, mince)
  for (const pricePerKgPiasters of [0, -1]) {
    await assert.rejects(Product.where({ id }).updateAndCount({ pricePerKgPiasters }), CHECK_VIOLATION)
  }
})

test('a category or variant in use cannot be deleted', async () => {
  await addProduct(angus, mince)
  await assert.rejects(Category.where({ id: angus }).deleteAndCount(), RESTRICT_VIOLATION)
  await assert.rejects(Variant.where({ id: mince }).deleteAndCount(), RESTRICT_VIOLATION)
})
