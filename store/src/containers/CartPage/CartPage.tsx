import { useLoaderData } from 'react-router'
import { CartRow } from '../../components/cart/CartRow.tsx'
import { CartTotals } from '../../components/cart/CartTotals.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { PageMessage } from '../../components/ui/PageMessage.tsx'
import { useCart } from '../../hooks/useCart.ts'
import { setCartWeight } from '../../lib/cart-storage.ts'
import { readCartItems } from '../../lib/cart.ts'
import type { productsLoader } from '../ProductsPage/ProductsPage.data.ts'
import { useStoreData } from '../StoreLayout/StoreLayout.data.ts'
import styles from './CartPage.module.css'

export function CartPage() {
  const { products } = useLoaderData<typeof productsLoader>()
  const { info } = useStoreData()
  const { items, totalPiasters, canOrder } = readCartItems(useCart(), products)

  if (items.length === 0) {
    return (
      <PageMessage>
        <title>السلة | كيلو وربع</title>
        <h1>سلتك فاضية</h1>
        <ButtonLink to="/">شوف الأصناف</ButtonLink>
      </PageMessage>
    )
  }
  return (
    <>
      <title>السلة | كيلو وربع</title>
      <h1>السلة</h1>
      <div className={styles.cart}>
        <ul className={styles.items}>
          {items.map((item) => (
            <CartRow
              key={item.productId}
              item={item}
              onWeightChange={(grams) => setCartWeight(item.productId, grams)}
              onRemove={() => setCartWeight(item.productId, 0)}
            />
          ))}
        </ul>
        <div className={styles.summary}>
          {totalPiasters > 0 && (
            <CartTotals itemsPiasters={totalPiasters} deliveryPiasters={info.deliveryFeePiasters} isEstimate />
          )}
          {!info.ordersOpen && <p>الطلب من الموقع مقفول دلوقتي، وسلتك هتفضل محفوظة.</p>}
          {info.ordersOpen && !canOrder && <p>راجع الأصناف اللي فيها ملاحظة عشان تكمل.</p>}
          {info.ordersOpen && canOrder && <ButtonLink to="/checkout">كمل الطلب</ButtonLink>}
          <ButtonLink to="/" variant="secondary">
            ضيف أصناف تانية
          </ButtonLink>
        </div>
      </div>
    </>
  )
}
