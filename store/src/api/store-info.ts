import { request } from './client.ts'

export type StoreInfo = {
  /** Null until the shop sets it. */
  deliveryFeePiasters: number | null
  contactPhone: string | null
  ordersOpen: boolean
  areas: { id: number; name: string }[]
}

export type DemoAccount = { email: string; password: string }

export const fetchStoreInfo = (signal: AbortSignal) => request<StoreInfo>('/store-info', { signal })

/** Null on a real shop. A failure only hides the hint. */
export async function fetchDemoAccount(signal: AbortSignal) {
  const answer = await request<{ accounts: { customer: DemoAccount } | null }>('/demo-accounts', { signal }).catch(
    () => null,
  )
  return answer?.accounts?.customer ?? null
}
