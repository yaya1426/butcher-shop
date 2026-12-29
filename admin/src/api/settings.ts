import { request } from './client.ts'

export type DeliveryArea = { id: number; name: string }

export type Settings = {
  /** Null until it is saved for the first time. */
  deliveryFeePiasters: number | null
  contactPhone: string | null
  ordersOpen: boolean
  areas: DeliveryArea[]
}

export const fetchSettings = (signal: AbortSignal) => request<Settings>('/admin/settings', { signal })
export const saveSettings = (body: {
  deliveryFeePiasters: number
  contactPhone: string
  ordersOpen: boolean
}) => request('/admin/settings', { method: 'PUT', body })
export const addArea = (name: string) => request('/admin/delivery-areas', { method: 'POST', body: { name } })
export const removeArea = (id: string) =>
  request(`/admin/delivery-areas/${encodeURIComponent(id)}`, { method: 'DELETE' })
