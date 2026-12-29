import type { Product } from '../api/catalog.ts'
import type { CartLine } from './cart-storage.ts'
import { priceOf } from './weight.ts'

export type CartItem = CartLine & {
  /** Missing when the shop no longer sells it. */
  product: Product | undefined
  pricePiasters: number
  /** Why it cannot be ordered as it is. */
  problem: 'gone' | 'short' | null
}

/** The cart with today's products and prices. Items with a problem are not in the total. */
export function readCartItems(lines: CartLine[], products: Product[]) {
  const items = lines.map((line): CartItem => {
    const product = products.find(({ id }) => id === line.productId)
    if (!product || product.availableGrams === 0) return { ...line, product, pricePiasters: 0, problem: 'gone' }
    if (line.weightGrams > product.availableGrams) return { ...line, product, pricePiasters: 0, problem: 'short' }
    const pricePiasters = priceOf(line.weightGrams, product.pricePerKgPiasters)
    return { ...line, product, pricePiasters, problem: null }
  })
  return {
    items,
    totalPiasters: items.reduce((sum, item) => sum + item.pricePiasters, 0),
    canOrder: items.length > 0 && items.every((item) => item.problem === null),
  }
}
