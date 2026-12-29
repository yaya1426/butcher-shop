import { db } from '../data/db.ts'

const { Category, Variant, Product } = db.orm.public

type Label = { name: string; sortOrder: number }

export const listCategories = () => Category.orderBy([(c) => c.sortOrder.asc(), (c) => c.name.asc()]).all()
export const createCategory = (label: Label) => Category.create(label)
export const updateCategory = (id: number, label: Label) => Category.where({ id }).updateFirst(label)
export const deleteCategory = (id: number) => Category.where({ id }).deleteAndCount()

export const listVariants = () => Variant.orderBy([(v) => v.sortOrder.asc(), (v) => v.name.asc()]).all()
export const createVariant = (label: Label) => Variant.create(label)
export const updateVariant = (id: number, label: Label) => Variant.where({ id }).updateFirst(label)
export const deleteVariant = (id: number) => Variant.where({ id }).deleteAndCount()

export const findOrCreateCategory = async (label: Label) =>
  (await Category.upsert({ create: label, update: {}, conflictOn: ['name'] })).id
export const findOrCreateVariant = async (label: Label) =>
  (await Variant.upsert({ create: label, update: {}, conflictOn: ['name'] })).id

const productsWithNames = Product.include('category').include('variant')

export const listProducts = (only: { isActive?: boolean } = {}) => productsWithNames.where(only).all()
export const findProduct = (id: number) => productsWithNames.where({ id }).first()

export async function createProduct(product: {
  categoryId: number
  variantId: number
  description: string | null
  pricePerKgPiasters: number
}) {
  return (await Product.create(product)).id
}

/** False when there is no such product. */
export async function updateProduct(
  id: number,
  changes: {
    description?: string | null
    imageUrl?: string | null
    pricePerKgPiasters?: number
    isActive?: boolean
  },
) {
  return (await Product.where({ id }).updateAndCount(changes)) === 1
}
