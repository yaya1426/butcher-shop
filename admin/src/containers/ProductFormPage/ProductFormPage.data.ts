import { type ActionFunctionArgs, type LoaderFunctionArgs, redirect } from 'react-router'
import { formError, toActionError } from '../../api/action-error.ts'
import {
  createProduct,
  fetchCategories,
  fetchProduct,
  fetchVariants,
  updateProduct,
} from '../../api/catalog.ts'
import { readText } from '../../lib/form.ts'
import { parsePounds } from '../../lib/money.ts'

export async function newProductLoader({ request }: LoaderFunctionArgs) {
  const [categories, variants] = await Promise.all([
    fetchCategories(request.signal),
    fetchVariants(request.signal),
  ])
  return { product: null, categories, variants }
}

export async function editProductLoader({ request, params }: LoaderFunctionArgs) {
  return { product: await fetchProduct(params.id ?? '', request.signal), categories: [], variants: [] }
}

export async function saveProductAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  const pricePerKgPiasters = parsePounds(readText(form, 'price'))
  if (!pricePerKgPiasters) {
    return formError(
      'اكتب السعر بالأرقام وأكبر من صفر، وبحد أقصى رقمين بعد العلامة. مثلًا 400 أو 400.50',
    )
  }
  const details = { pricePerKgPiasters, description: readText(form, 'description') }
  try {
    if (params.id) {
      await updateProduct(params.id, details)
    } else {
      await createProduct({
        ...details,
        categoryId: Number(readText(form, 'categoryId')),
        variantId: Number(readText(form, 'variantId')),
      })
    }
  } catch (error) {
    return toActionError(error)
  }
  // Back to the list as it was. After adding, only if the new product is in it.
  const { search } = new URL(request.url)
  return redirect(params.id || !search ? `/products${search}` : `/products?category=${readText(form, 'categoryId')}`)
}
