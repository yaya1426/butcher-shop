import { db } from '../data/db.ts'
import type { Transaction } from './transaction.ts'

export type StockReason =
  | 'restock'
  | 'waste'
  | 'correction'
  | 'sale'
  | 'weight_adjustment'
  | 'order_cancelled'

/** False when there is no such product. */
export async function addStock(productId: number, grams: number, tx: Transaction) {
  const changed = await tx.orm.public.Product.where({ id: productId }).updateAndCount((p, { fns }) => ({
    stockGrams: fns.add(p.stockGrams, grams),
  }))
  return changed === 1
}

/** False when that much is not there. Checked while updating, so two sales cannot share a kilo. */
export async function deductStock(productId: number, grams: number, tx: Transaction) {
  const changed = await tx.orm.public.Product.where({ id: productId })
    .where((p) => p.stockGrams.gte(grams))
    .updateAndCount((p, { fns }) => ({ stockGrams: fns.subtract(p.stockGrams, grams) }))
  return changed === 1
}

/** False when the stock is no longer the expected one. */
export async function replaceStock(
  productId: number,
  stock: { from: number; to: number },
  tx: Transaction,
) {
  const product = tx.orm.public.Product.where({ id: productId, stockGrams: stock.from })
  return (await product.updateAndCount({ stockGrams: stock.to })) === 1
}

export async function findStock(productId: number, tx: Transaction) {
  const product = await tx.orm.public.Product.where({ id: productId }).select('stockGrams').first()
  return product?.stockGrams
}

export async function recordMovement(
  movement: {
    productId: number
    userId: number
    orderId?: number
    changeGrams: number
    reason: StockReason
  },
  tx: Transaction,
) {
  await tx.orm.public.StockMovement.create(movement)
}

/** The newest first, starting after the movement "before". */
export function listMovements(productId: number, limit: number, before?: number) {
  const movements = db.orm.public.StockMovement.where({ productId })
  return (before === undefined ? movements : movements.where((m) => m.id.lt(before)))
    .include('user', (user) => user.select('name'))
    .orderBy((m) => m.id.desc())
    .limit(limit)
    .all()
}
