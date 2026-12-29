import { useLoaderData, useSearchParams } from 'react-router'
import type { Label } from '../../api/catalog.ts'
import { FilterRow } from '../../components/products/FilterRow.tsx'
import { ProductCard } from '../../components/products/ProductCard.tsx'
import type { productsLoader } from './ProductsPage.data.ts'
import styles from './ProductsPage.module.css'

export function ProductsPage() {
  const { products } = useLoaderData<typeof productsLoader>()
  const [params] = useSearchParams()
  const categoryId = params.get('category')
  const variantId = params.get('variant')
  const inCategory = products.filter(({ category }) => !categoryId || String(category.id) === categoryId)
  const inVariant = products.filter(({ variant }) => !variantId || String(variant.id) === variantId)
  const shown = inCategory.filter((product) => inVariant.includes(product))

  const linkWith = (name: string) => (id: number | null) => {
    const next = new URLSearchParams(params)
    if (id === null) next.delete(name)
    else next.set(name, String(id))
    return `?${next.toString()}`
  }

  return (
    <>
      <title>كيلو وربع | لحمة طازة بالكيلو</title>
      <div className={styles.hero}>
        <h1>لحمة طازة، بالوزن اللي يناسبك</h1>
        <p>اختار النوع والتقطيع، وحدد الوزن من ربع كيلو. بنقطعها يوم التوصيل، والدفع عند الاستلام.</p>
      </div>
      {products.length > 0 && (
        <div className={styles.filters}>
          {/* Each row offers only what the other one leaves, so no choice leads to nothing. */}
          <FilterRow
            title="النوع"
            options={distinct(inVariant.map(({ category }) => category))}
            selectedId={categoryId}
            linkTo={linkWith('category')}
          />
          <FilterRow
            title="التقطيع"
            options={distinct(inCategory.map(({ variant }) => variant))}
            selectedId={variantId}
            linkTo={linkWith('variant')}
          />
        </div>
      )}
      {shown.length === 0 ? (
        <p className={styles.empty}>
          {products.length === 0 ? 'لسه بنجهز الأصناف. ارجع لنا قريب.' : 'مفيش أصناف بالاختيارات دي.'}
        </p>
      ) : (
        <ul className={styles.grid}>
          {shown.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </>
  )
}

function distinct(labels: Label[]) {
  return [...new Map(labels.map((label) => [label.id, label])).values()]
}
