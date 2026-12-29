import { useState } from 'react'
import { Link, useActionData, useLoaderData, useNavigation, useSearchParams } from 'react-router'
import { StockForm } from '../../components/stock/StockForm.tsx'
import { StockMovementsList } from '../../components/stock/StockMovementsList.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { SuccessMessage } from '../../components/ui/SuccessMessage.tsx'
import { formatWeight } from '../../lib/weight.ts'
import type { productStockAction, productStockLoader } from './ProductStockPage.data.ts'
import styles from './ProductStockPage.module.css'

export function ProductStockPage() {
  const { product, movements, nextBefore } = useLoaderData<typeof productStockLoader>()
  const result = useActionData<typeof productStockAction>()
  const isPending = useNavigation().formMethod === 'POST'
  // Saving starts an empty form. An error after it leaves the form alone.
  const [savedAt, setSavedAt] = useState(0)
  if (result && 'savedAt' in result && result.savedAt && result.savedAt !== savedAt) setSavedAt(result.savedAt)
  const [params] = useSearchParams()
  const isOlderPage = params.has('before')
  const name = `${product.category.name} ${product.variant.name}`

  return (
    <div className={styles.page}>
      <title>{`مخزون ${name} | كيلو وربع`}</title>
      <div>
        <Link to="/products" className={styles.back}>
          كل الأصناف
        </Link>
        <h1>مخزون {name}</h1>
        <p className={styles.stock}>المتاح دلوقتي: {formatWeight(product.stockGrams)}</p>
      </div>
      <StockForm key={savedAt} stockGrams={product.stockGrams} isPending={isPending}>
        {!isPending && result && 'error' in result && result.error && <ErrorMessage>{result.error}</ErrorMessage>}
        {!isPending && result && 'message' in result && result.message && <SuccessMessage>{result.message}</SuccessMessage>}
      </StockForm>
      <section>
        <h2>سجل الحركات</h2>
        {movements.length === 0 ? <p>لسه مفيش حركات.</p> : <StockMovementsList movements={movements} />}
        <nav aria-label="صفحات السجل" className={styles.pages}>
          {isOlderPage && (
            <ButtonLink variant="secondary" to="?">
              أحدث الحركات
            </ButtonLink>
          )}
          {nextBefore !== null && (
            <ButtonLink variant="secondary" to={`?before=${nextBefore}`}>
              حركات أقدم
            </ButtonLink>
          )}
        </nav>
      </section>
    </div>
  )
}
