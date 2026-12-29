import { db } from '../../src/data/db.ts'

/** A product of its own category and variant. */
export async function addProduct(
  category: string,
  variant: string,
  more: { pricePerKgPiasters?: number; stockGrams?: number; isActive?: boolean } = {},
) {
  const { Category, Variant, Product } = db.orm.public
  const upsert = { update: {}, conflictOn: ['name'] as ['name'] }
  const { id: categoryId } = await Category.upsert({ create: { name: category }, ...upsert })
  const { id: variantId } = await Variant.upsert({ create: { name: variant }, ...upsert })
  return Product.create({ categoryId, variantId, pricePerKgPiasters: 40_000, ...more })
}
