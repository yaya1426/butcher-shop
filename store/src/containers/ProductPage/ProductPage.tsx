import { useState } from 'react'
import { Link, useLoaderData } from 'react-router'
import { nameOf } from '../../api/catalog.ts'
import { ProductImage } from '../../components/products/ProductImage.tsx'
import { WeightPicker } from '../../components/products/WeightPicker.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { useCart } from '../../hooks/useCart.ts'
import { setCartWeight } from '../../lib/cart-storage.ts'
import { formatMoney } from '../../lib/money.ts'
import { formatWeight, priceOf, STEP_GRAMS } from '../../lib/weight.ts'
import type { productLoader } from './ProductPage.data.ts'
import styles from './ProductPage.module.css'

export function ProductPage() {
  const { product } = useLoaderData<typeof productLoader>()
  const { id, availableGrams, pricePerKgPiasters, description } = product
  const inCart = useCart().find(({ productId }) => productId === id)?.weightGrams ?? 0
  const [weight, setWeight] = useState(Math.min(1000, availableGrams))
  const [isAdded, setIsAdded] = useState(false)
  const left = availableGrams - inCart
  const chosen = Math.min(weight, left)

  return (
    <>
      <title>{`${nameOf(product)} | كيلو وربع`}</title>
      <Link to="/" className={styles.back}>
        كل الأصناف
      </Link>
      <article className={styles.product}>
        <div className={styles.image}>
          <ProductImage product={product} />
        </div>
        <div className={styles.details}>
          <h1>{nameOf(product)}</h1>
          <p className={styles.price}>{formatMoney(pricePerKgPiasters)} للكيلو</p>
          {description && <p className={styles.description}>{description}</p>}
          {availableGrams === 0 && <p className={styles.soldOut}>غير متاح دلوقتي</p>}
          {left >= STEP_GRAMS && (
            <>
              <div className={styles.choice}>
                <WeightPicker label="الوزن" weightGrams={chosen} maxGrams={left} onWeightChange={setWeight} />
                <strong className={styles.total}>{formatMoney(priceOf(chosen, pricePerKgPiasters))}</strong>
              </div>
              <Button
                onClick={() => {
                  setCartWeight(id, inCart + chosen)
                  setIsAdded(true)
                }}
              >
                أضف للسلة
              </Button>
            </>
          )}
          {inCart > 0 && (
            <div className={styles.inCart}>
              <output>
                {isAdded ? 'اتضاف. ' : ''}في سلتك {formatWeight(inCart)}
                {left < STEP_GRAMS && '، وده كل المتاح'}
              </output>
              <ButtonLink to="/cart" variant="secondary">
                افتح السلة
              </ButtonLink>
            </div>
          )}
        </div>
      </article>
    </>
  )
}
