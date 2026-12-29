import { AppError } from '../errors.ts'
import { isDuplicate, isStillReferenced } from '../repositories/constraint-errors.ts'
import * as products from '../repositories/products.repository.ts'

/** 100,000 pounds per kilo: a typing mistake, not a price. */
const MAX_PRICE_PIASTERS = 10_000_000

export type LabelInput = { name: string; sortOrder: number }
export type ProductChanges = {
  description?: string | null | undefined
  pricePerKgPiasters?: number | undefined
  isActive?: boolean | undefined
}

type Product = NonNullable<Awaited<ReturnType<typeof products.findProduct>>>

export const listCategories = products.listCategories
export const listVariants = products.listVariants

export const addCategory = (input: LabelInput) => saveLabel(input, products.createCategory)
export const addVariant = (input: LabelInput) => saveLabel(input, products.createVariant)

export const changeCategory = (id: number, input: LabelInput) =>
  saveLabel(input, (label) => products.updateCategory(id, label))
export const changeVariant = (id: number, input: LabelInput) =>
  saveLabel(input, (label) => products.updateVariant(id, label))

export const removeCategory = (id: number) => removeLabel(() => products.deleteCategory(id))
export const removeVariant = (id: number) => removeLabel(() => products.deleteVariant(id))

export async function listAllProducts() {
  return (await products.listProducts()).map(toAdminProduct).toSorted(byCatalogOrder)
}

export async function getAnyProduct(id: number) {
  const product = await products.findProduct(id)
  if (!product) throw noSuch('الصنف')
  return toAdminProduct(product)
}

export async function addProduct(input: {
  categoryId: number
  variantId: number
  description?: string | null | undefined
  pricePerKgPiasters: number
}) {
  checkPrice(input.pricePerKgPiasters)
  try {
    const id = await products.createProduct({
      categoryId: input.categoryId,
      variantId: input.variantId,
      description: cleanDescription(input.description),
      pricePerKgPiasters: input.pricePerKgPiasters,
    })
    return await getAnyProduct(id)
  } catch (error) {
    if (isDuplicate(error)) throw new AppError('ALREADY_EXISTS', 'الصنف ده موجود قبل كده.')
    if (isStillReferenced(error)) throw noSuch('الكاتيجوري أو الفاريشن')
    throw error
  }
}

export async function changeProduct(id: number, changes: ProductChanges) {
  const { pricePerKgPiasters, description, isActive } = changes
  if (pricePerKgPiasters !== undefined) checkPrice(pricePerKgPiasters)
  const found = await products.updateProduct(id, {
    ...(pricePerKgPiasters !== undefined && { pricePerKgPiasters }),
    ...(description !== undefined && { description: cleanDescription(description) }),
    ...(isActive !== undefined && { isActive }),
  })
  if (!found) throw noSuch('الصنف')
  return getAnyProduct(id)
}

async function saveLabel<T>(input: LabelInput, save: (label: LabelInput) => Promise<T | null>) {
  // Extra spaces, and the invisible marks in pasted text, would let the same name in twice.
  const name = input.name.normalize('NFC').replace(/\p{Cf}/gu, '').trim().replace(/\s+/g, ' ')
  if (!name) throw new AppError('INVALID_REQUEST', 'اكتب الاسم.')
  try {
    const saved = await save({ name, sortOrder: input.sortOrder })
    if (!saved) throw noSuch('الاسم')
    return saved
  } catch (error) {
    if (isDuplicate(error)) throw new AppError('ALREADY_EXISTS', `«${name}» موجود قبل كده.`)
    throw error
  }
}

async function removeLabel(remove: () => Promise<number>) {
  try {
    if ((await remove()) === 0) throw noSuch('الاسم')
  } catch (error) {
    if (isStillReferenced(error)) {
      throw new AppError('IN_USE', 'مش هينفع يتمسح لأن في أصناف مربوطة بيه.')
    }
    throw error
  }
}

function checkPrice(piasters: number) {
  if (piasters <= 0) throw new AppError('INVALID_REQUEST', 'السعر لازم يكون أكبر من صفر.')
  if (piasters > MAX_PRICE_PIASTERS) throw new AppError('INVALID_REQUEST', 'السعر ده كبير زيادة. راجعه.')
}

function cleanDescription(description: string | null | undefined) {
  const text = description?.trim()
  return text ? text : null
}

function noSuch(what: string) {
  return new AppError('NOT_FOUND', `${what} ده مش موجود.`)
}

function toAdminProduct(product: Product) {
  const { id, description, imageUrl, pricePerKgPiasters, stockGrams, isActive, category, variant } = product
  return { id, category, variant, description, imageUrl, pricePerKgPiasters, stockGrams, isActive }
}

type Labelled = Pick<Product, 'category' | 'variant'>

export function byCatalogOrder(a: Labelled, b: Labelled) {
  return compareLabels(a.category, b.category) || compareLabels(a.variant, b.variant)
}

function compareLabels(a: LabelInput, b: LabelInput) {
  return a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'ar')
}
