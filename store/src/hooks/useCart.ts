import { useSyncExternalStore } from 'react'
import { readCart, subscribeToCart } from '../lib/cart-storage.ts'

export function useCart() {
  return useSyncExternalStore(subscribeToCart, readCart)
}
