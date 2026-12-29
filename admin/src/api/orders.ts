import { request } from './client.ts'

export type OrderStatus = 'new' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled'
export type NextStatus = 'preparing' | 'out_for_delivery' | 'delivered'

export type OrderItem = {
  id: number
  name: string
  pricePerKgPiasters: number
  orderedWeightGrams: number
  /** Null until it is weighed. */
  actualWeightGrams: number | null
  lineTotalPiasters: number
}

export type Order = {
  id: number
  status: OrderStatus
  createdAt: string
  customerName: string
  contactPhone: string
  deliveryAreaName: string
  deliveryAddress: string
  notes: string | null
  deliveryFeePiasters: number
  totalPiasters: number
  isTotalFinal: boolean
  items: OrderItem[]
}

const pathOf = (id: string) => `/admin/orders/${encodeURIComponent(id)}`

export const fetchOrders = (query: URLSearchParams, signal: AbortSignal) =>
  request<{ orders: Order[]; nextBefore: number | null }>(`/admin/orders?${query.toString()}`, { signal })
export const fetchOrder = async (id: string, signal: AbortSignal) =>
  (await request<{ order: Order }>(pathOf(id), { signal })).order
export const moveOrder = (id: string, status: string) =>
  request(`${pathOf(id)}/status`, { method: 'PUT', body: { status } })
export const cancelOrder = (id: string) => request(`${pathOf(id)}/cancel`, { method: 'POST' })
export const saveItemWeight = (id: string, itemId: string, weightGrams: number) =>
  request(`${pathOf(id)}/items/${itemId}/weight`, { method: 'PUT', body: { weightGrams } })
