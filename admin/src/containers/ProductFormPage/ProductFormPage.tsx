import { useActionData, useLoaderData, useLocation, useNavigation } from 'react-router'
import { ProductForm } from '../../components/products/ProductForm.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { PageMessage } from '../../components/ui/PageMessage.tsx'
import type { editProductLoader, newProductLoader, saveProductAction } from './ProductFormPage.data.ts'
import { ProductImageSection } from './ProductImageSection.tsx'

export function ProductFormPage() {
  const { product, categories, variants } = useLoaderData<typeof newProductLoader | typeof editProductLoader>()
  const result = useActionData<typeof saveProductAction>()
  const navigation = useNavigation()
  const { search } = useLocation()

  if (!product && (categories.length === 0 || variants.length === 0)) {
    return (
      <PageMessage>
        <title>صنف جديد | كيلو وربع</title>
        <h1>ضيف الكتالوج الأول</h1>
        <p>الصنف بيتركب من كاتيجوري وفاريشن، فمحتاج واحد على الأقل من كل نوع.</p>
        <ButtonLink to="/catalog">افتح الكتالوج</ButtonLink>
      </PageMessage>
    )
  }
  const title = product ? `${product.category.name} ${product.variant.name}` : 'صنف جديد'
  return (
    <>
      <title>{`${title} | كيلو وربع`}</title>
      <h1>{title}</h1>
      <ProductForm
        product={product}
        categories={categories}
        variants={variants}
        error={result?.error}
        isPending={navigation.formMethod === 'POST'}
        backTo={`/products${search}`}
      />
      {product && <ProductImageSection product={product} />}
    </>
  )
}
