import type { LoaderFunctionArgs } from 'react-router'
import { fetchProduct } from '../../api/catalog.ts'

export async function productLoader({ request, params }: LoaderFunctionArgs) {
  return { product: await fetchProduct(params.id ?? '', request.signal) }
}
