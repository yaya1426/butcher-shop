import { useFetcher } from 'react-router'
import type { Product } from '../../api/catalog.ts'
import { ProductRow } from '../../components/products/ProductRow.tsx'
import type { productsAction } from './ProductsPage.data.ts'

/** Sends its own requests, so several products can be changed at the same time. */
export function ProductItem({ product }: { product: Product }) {
  const fetcher = useFetcher<typeof productsAction>()
  return (
    <ProductRow
      product={product}
      isPending={fetcher.state !== 'idle'}
      error={fetcher.data?.error}
      onActiveChange={(isActive) => void fetcher.submit({ id: product.id, isActive }, { method: 'post' })}
    />
  )
}
