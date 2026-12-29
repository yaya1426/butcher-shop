import { request } from './client.ts'

/** A category or a variant: a name and its place in the lists. */
export type Label = { id: number; name: string; sortOrder: number }
export type LabelInput = Omit<Label, 'id'>
export type LabelKind = 'categories' | 'variants'

export type Product = {
  id: number
  category: Label
  variant: Label
  description: string | null
  imageUrl: string | null
  pricePerKgPiasters: number
  stockGrams: number
  isActive: boolean
}

const get = (signal: AbortSignal) => ({ signal })

export const fetchCategories = async (signal: AbortSignal) =>
  (await request<{ categories: Label[] }>('/admin/categories', get(signal))).categories
export const fetchVariants = async (signal: AbortSignal) =>
  (await request<{ variants: Label[] }>('/admin/variants', get(signal))).variants

export const createLabel = (kind: LabelKind, body: LabelInput) =>
  request(`/admin/${kind}`, { method: 'POST', body })
export const updateLabel = (kind: LabelKind, id: number, body: LabelInput) =>
  request(`/admin/${kind}/${id}`, { method: 'PUT', body })
export const deleteLabel = (kind: LabelKind, id: number) =>
  request(`/admin/${kind}/${id}`, { method: 'DELETE' })

export const fetchProducts = async (signal: AbortSignal) =>
  (await request<{ products: Product[] }>('/admin/products', get(signal))).products
export const fetchProduct = async (id: string, signal: AbortSignal) =>
  (await request<{ product: Product }>(`/admin/products/${encodeURIComponent(id)}`, get(signal))).product

export const createProduct = (body: {
  categoryId: number
  variantId: number
  description: string
  pricePerKgPiasters: number
}) => request('/admin/products', { method: 'POST', body })
export const updateProduct = (
  id: string | number,
  body: { description?: string; pricePerKgPiasters?: number; isActive?: boolean },
) => request(`/admin/products/${id}`, { method: 'PATCH', body })

export const saveProductImage = (id: string, photo: File) =>
  request(`/admin/products/${encodeURIComponent(id)}/image`, { method: 'PUT', body: photo })
export const removeProductImage = (id: string) =>
  request(`/admin/products/${encodeURIComponent(id)}/image`, { method: 'DELETE' })
