import { useState } from 'react'
import { useActionData, useLoaderData, useNavigation } from 'react-router'
import { nameOf } from '../../api/catalog.ts'
import { CartTotals } from '../../components/cart/CartTotals.tsx'
import { CheckoutForm } from '../../components/orders/CheckoutForm.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { PageLoading } from '../../components/ui/PageLoading.tsx'
import { PageMessage } from '../../components/ui/PageMessage.tsx'
import { useCart } from '../../hooks/useCart.ts'
import { readCartItems } from '../../lib/cart.ts'
import { formatWeight } from '../../lib/weight.ts'
import { useStoreData } from '../StoreLayout/StoreLayout.data.ts'
import type { checkoutAction, checkoutLoader } from './CheckoutPage.data.ts'
import styles from './CheckoutPage.module.css'

export function CheckoutPage() {
  const { user, products } = useLoaderData<typeof checkoutLoader>()
  const { info } = useStoreData()
  const result = useActionData<typeof checkoutAction>()
  const isPending = useNavigation().state !== 'idle'
  const { items, totalPiasters, canOrder } = readCartItems(useCart(), products)
  // One for this visit to the page: sending the order again after a lost answer finds the same one.
  const [requestId] = useState(() => crypto.randomUUID())

  if (items.length === 0 && isPending) return <PageLoading />
  if (!canOrder || !info.ordersOpen) {
    return (
      <PageMessage>
        <title>تأكيد الأوردر | كيلو وربع</title>
        <h1>{info.ordersOpen ? 'راجع سلتك الأول' : 'الطلب مقفول دلوقتي'}</h1>
        {result?.error && <p>{result.error}</p>}
        <ButtonLink to="/cart">افتح السلة</ButtonLink>
      </PageMessage>
    )
  }
  return (
    <>
      <title>تأكيد الأوردر | كيلو وربع</title>
      <h1>تأكيد الأوردر</h1>
      <CheckoutForm areas={info.areas} phone={user.phone ?? ''} error={result?.error} isPending={isPending}>
        <input type="hidden" name="requestId" value={requestId} />
        <ul className={styles.items}>
          {items.map(({ productId, product, weightGrams }) => (
            <li key={productId}>
              {product && nameOf(product)}: {formatWeight(weightGrams)}
            </li>
          ))}
        </ul>
        <CartTotals itemsPiasters={totalPiasters} deliveryPiasters={info.deliveryFeePiasters} isEstimate />
      </CheckoutForm>
    </>
  )
}
