import { useFetcher } from 'react-router'
import type { Product } from '../../api/catalog.ts'
import { ProductImageField } from '../../components/products/ProductImageField.tsx'
import type { imageAction } from './ProductFormPage.data.ts'

/** Saves the photo as soon as it is chosen, apart from the rest of the product. */
export function ProductImageSection({ product }: { product: Product }) {
  const fetcher = useFetcher<typeof imageAction>()
  const action = `/products/${product.id}/image`
  return (
    <ProductImageField
      imageUrl={product.imageUrl}
      error={fetcher.data?.error}
      isPending={fetcher.state !== 'idle'}
      onChoose={(photo) => {
        const form = new FormData()
        form.set('photo', photo)
        void fetcher.submit(form, { method: 'post', action, encType: 'multipart/form-data' })
      }}
      onRemove={() => void fetcher.submit(null, { method: 'delete', action })}
    />
  )
}
