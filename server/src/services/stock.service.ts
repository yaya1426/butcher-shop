import { AppError } from '../errors.ts'
import * as stock from '../repositories/stock.repository.ts'
import { runInTransaction, type Transaction } from '../repositories/transaction.ts'
import { formatKilos } from './weight.ts'

const PAGE_SIZE = 50

export type StockChange = { productId: number; userId: number } & (
  | { reason: 'restock' | 'waste'; grams: number }
  /** What was counted, and the stock that was on the screen at that time. */
  | { reason: 'correction'; countedGrams: number; shownGrams: number }
)

/** What the shop itself records. Orders change the stock in a transaction of their own. */
export function changeStock(change: StockChange) {
  return runInTransaction(async (tx) => {
    const changeGrams = await applyChange(change, tx)
    if (changeGrams !== 0) {
      const { productId, userId, reason } = change
      await stock.recordMovement({ productId, userId, reason, changeGrams }, tx)
    }
    return { changeGrams, stockGrams: await getStock(change.productId, tx) }
  })
}

export async function listStockMovements(productId: number, before?: number) {
  const movements = await stock.listMovements(productId, PAGE_SIZE + 1, before)
  const page = movements.slice(0, PAGE_SIZE)
  return {
    movements: page.map(({ id, changeGrams, reason, createdAt, user }) => ({
      id,
      changeGrams,
      reason,
      createdAt,
      userName: user?.name ?? '',
    })),
    nextBefore: movements.length > PAGE_SIZE ? (page.at(-1)?.id ?? null) : null,
  }
}

/** Changes the stock and returns the difference. */
async function applyChange(change: StockChange, tx: Transaction) {
  const { productId } = change
  if (change.reason === 'correction') {
    const { shownGrams, countedGrams } = change
    if (!(await stock.replaceStock(productId, { from: shownGrams, to: countedGrams }, tx))) {
      const now = formatKilos(await getStock(productId, tx))
      throw new AppError('STOCK_CHANGED', `الرصيد اتغير وبقى ${now}. راجع العدد وسجل تاني.`)
    }
    return countedGrams - shownGrams
  }
  if (change.grams <= 0) throw new AppError('INVALID_REQUEST', 'الوزن لازم يكون أكبر من صفر.')
  if (change.reason === 'restock') {
    if (!(await stock.addStock(productId, change.grams, tx))) throw noSuchProduct()
    return change.grams
  }
  if (!(await stock.deductStock(productId, change.grams, tx))) {
    const now = formatKilos(await getStock(productId, tx))
    throw new AppError('NOT_ENOUGH_STOCK', `الرصيد ${now} بس، ومش هينفع يتسجل هالك أكتر منه.`)
  }
  return -change.grams
}

async function getStock(productId: number, tx: Transaction) {
  const grams = await stock.findStock(productId, tx)
  if (grams === undefined) throw noSuchProduct()
  return grams
}

function noSuchProduct() {
  return new AppError('NOT_FOUND', 'الصنف ده مش موجود.')
}
