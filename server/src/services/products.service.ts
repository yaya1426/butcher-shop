import { AppError } from '../errors.ts'
import { isDuplicate, isStillReferenced } from '../repositories/constraint-errors.ts'
import * as images from '../repositories/images.repository.ts'
import * as products from '../repositories/products.repository.ts'
import { toStoredImage } from './images.ts'
import { cleanName } from './names.ts'
import { toOrderableGrams } from './weight.ts'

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

/** What customers see. Hidden products are not in it, and the exact stock is not shown. */
export async function listStoreProducts() {
  const active = await products.listProducts({ isActive: true })
  return active.toSorted(byCatalogOrder).map(toStoreProduct)
}

export async function getStoreProduct(id: number) {
  const product = await products.findProduct(id)
  if (!product?.isActive) throw noSuch('الصنف')
  return toStoreProduct(product)
}

export const productImagesFolder = images.imagesFolder

/** Shrinks and stores the photo, then removes the one before it. */
export async function changeProductImage(id: number, photo: Buffer) {
  const { imageUrl } = await getAnyProduct(id)
  const file = await images.saveImage(await toStoredImage(photo))
  await products.updateProduct(id, { imageUrl: `/api/images/${file}` })
  await removeImageFile(imageUrl)
  return getAnyProduct(id)
}

export async function removeProductImage(id: number) {
  const { imageUrl } = await getAnyProduct(id)
  await products.updateProduct(id, { imageUrl: null })
  await removeImageFile(imageUrl)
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
  const name = cleanName(input.name)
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

async function removeImageFile(imageUrl: string | null) {
  const file = imageUrl?.split('/').at(-1)
  if (file) await images.deleteImage(file)
}

function toStoreProduct(product: Product) {
  const { id, description, imageUrl, pricePerKgPiasters, stockGrams, category, variant } = product
  const availableGrams = toOrderableGrams(stockGrams)
  return { id, category, variant, description, imageUrl, pricePerKgPiasters, availableGrams }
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
