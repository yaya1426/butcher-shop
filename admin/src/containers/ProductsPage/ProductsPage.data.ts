import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { toActionError } from '../../api/action-error.ts'
import { fetchCategories, fetchProducts, updateProduct } from '../../api/catalog.ts'
import { readText } from '../../lib/form.ts'

export async function productsLoader({ request }: LoaderFunctionArgs) {
  const [products, categories] = await Promise.all([
    fetchProducts(request.signal),
    fetchCategories(request.signal),
  ])
  return { products, categories }
}

export async function productsAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await updateProduct(readText(form, 'id'), { isActive: readText(form, 'isActive') === 'true' })
  } catch (error) {
    return toActionError(error)
  }
  return null
}
