import { useLoaderData } from 'react-router'
import type { catalogLoader } from './CatalogPage.data.ts'
import styles from './CatalogPage.module.css'
import { CatalogSection } from './CatalogSection.tsx'

export function CatalogPage() {
  const { categories, variants } = useLoaderData<typeof catalogLoader>()
  return (
    <>
      <title>الكتالوج | كيلو وربع</title>
      <h1>الكتالوج</h1>
      <div className={styles.sections}>
        <CatalogSection kind="categories" title="الكاتيجوريز" hint="نوع اللحمة، زي أنجس وواجيو." labels={categories} />
        <CatalogSection kind="variants" title="الفاريشنز" hint="شكل التقطيع، زي مفروم وستيك." labels={variants} />
      </div>
    </>
  )
}
