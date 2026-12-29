import type { CartLine } from '../lib/cart-storage.ts'
import { request } from './client.ts'

export type OrderStatus = 'new' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled'

export type OrderItem = {
  id: number
  name: string
  pricePerKgPiasters: number
  orderedWeightGrams: number
  actualWeightGrams: number | null
  lineTotalPiasters: number
}

export type Order = {
  id: number
  status: OrderStatus
  createdAt: string
  contactPhone: string
  deliveryAreaName: string
  deliveryAddress: string
  notes: string | null
  deliveryFeePiasters: number
  totalPiasters: number
  isTotalFinal: boolean
  items: OrderItem[]
}

export const placeOrder = async (body: {
  /** The same for every try of one order, so that a lost answer does not make two. */
  requestId: string
  items: CartLine[]
  contactPhone: string
  deliveryAreaId: number
  deliveryAddress: string
  notes: string
}) => (await request<{ order: Order }>('/orders', { method: 'POST', body })).order

export const fetchOrders = (before: string | null, signal: AbortSignal) =>
  request<{ orders: Order[]; nextBefore: number | null }>(
    before ? `/orders?${new URLSearchParams({ before }).toString()}` : '/orders',
    { signal },
  )
export const fetchOrder = async (id: string, signal: AbortSignal) =>
  (await request<{ order: Order }>(`/orders/${encodeURIComponent(id)}`, { signal })).order
export const cancelOrder = (id: string) =>
  request(`/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
