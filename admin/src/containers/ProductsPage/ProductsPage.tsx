import { useLoaderData, useLocation, useSearchParams } from 'react-router'
import { CategoryFilter } from '../../components/products/CategoryFilter.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { ProductItem } from './ProductItem.tsx'
import type { productsLoader } from './ProductsPage.data.ts'
import styles from './ProductsPage.module.css'

export function ProductsPage() {
  const { products, categories } = useLoaderData<typeof productsLoader>()
  const { search } = useLocation()
  const [params] = useSearchParams()
  const categoryId = params.get('category')
  const shown = categoryId ? products.filter(({ category }) => String(category.id) === categoryId) : products

  return (
    <>
      <title>الأصناف | كيلو وربع</title>
      <div className={styles.heading}>
        <h1>الأصناف</h1>
        <ButtonLink to={`/products/new${search}`}>صنف جديد</ButtonLink>
      </div>
      {products.length > 0 && <CategoryFilter categories={categories} selectedId={categoryId} />}
      {shown.length === 0 ? (
        <p className={styles.empty}>
          {products.length === 0 ? 'لسه مفيش أصناف. ابدأ بزرار «صنف جديد».' : 'مفيش أصناف في الكاتيجوري دي.'}
        </p>
      ) : (
        <ul className={styles.list}>
          {shown.map((product) => (
            <ProductItem key={product.id} product={product} />
          ))}
        </ul>
      )}
    </>
  )
}
