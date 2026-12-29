import { useLoaderData } from 'react-router'
import { OrderCard } from '../../components/orders/OrderCard.tsx'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { PageMessage } from '../../components/ui/PageMessage.tsx'
import { useAutoRefresh } from '../../hooks/useAutoRefresh.ts'
import type { ordersLoader } from './OrdersPage.data.ts'
import styles from './OrdersPage.module.css'

export function OrdersPage() {
  const { orders, nextBefore } = useLoaderData<typeof ordersLoader>()
  useAutoRefresh()

  if (orders.length === 0) {
    return (
      <PageMessage>
        <title>أوردراتي | كيلو وربع</title>
        <h1>لسه ما طلبتش حاجة</h1>
        <ButtonLink to="/">شوف الأصناف</ButtonLink>
      </PageMessage>
    )
  }
  return (
    <>
      <title>أوردراتي | كيلو وربع</title>
      <h1>أوردراتي</h1>
      <ul className={styles.list}>
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </ul>
      {nextBefore !== null && (
        <ButtonLink variant="secondary" to={`?before=${nextBefore}`}>
          أوردرات أقدم
        </ButtonLink>
      )}
    </>
  )
}
