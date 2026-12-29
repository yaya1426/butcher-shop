import type { LoaderFunctionArgs } from 'react-router'
import { fetchProducts } from '../../api/catalog.ts'

export async function productsLoader({ request }: LoaderFunctionArgs) {
  return { products: await fetchProducts(request.signal) }
}
