import { request } from './client.ts'

export type Label = { id: number; name: string }

export type Product = {
  id: number
  category: Label
  variant: Label
  description: string | null
  imageUrl: string | null
  pricePerKgPiasters: number
  /** What can be ordered. Zero means that it is sold out. */
  availableGrams: number
}

export const nameOf = (product: Product) => `${product.category.name} ${product.variant.name}`

export const fetchProducts = async (signal: AbortSignal) =>
  (await request<{ products: Product[] }>('/products', { signal })).products
export const fetchProduct = async (id: string, signal: AbortSignal) =>
  (await request<{ product: Product }>(`/products/${encodeURIComponent(id)}`, { signal })).product
