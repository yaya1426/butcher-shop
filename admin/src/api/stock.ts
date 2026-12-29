import { request } from './client.ts'

export type StockReason =
  | 'restock'
  | 'waste'
  | 'correction'
  | 'sale'
  | 'weight_adjustment'
  | 'order_cancelled'

export type StockMovement = {
  id: number
  changeGrams: number
  reason: StockReason
  createdAt: string
  userName: string
}

export type StockChange =
  | { reason: 'restock' | 'waste'; grams: number }
  | { reason: 'correction'; countedGrams: number; shownGrams: number }

export const recordStockChange = (productId: number, change: StockChange) =>
  request<{ changeGrams: number; stockGrams: number }>('/admin/stock-movements', {
    method: 'POST',
    body: { productId, ...change },
  })

export function fetchStockMovements(productId: string, before: string | null, signal: AbortSignal) {
  const query = new URLSearchParams({ productId, ...(before && { before }) })
  return request<{ movements: StockMovement[]; nextBefore: number | null }>(
    `/admin/stock-movements?${query.toString()}`,
    { signal },
  )
}
