import { useLoaderData, useSearchParams } from 'react-router'
import { OrderCard } from '../../components/orders/OrderCard.tsx'
import { STATUS_LABELS } from '../../components/orders/status.ts'
import { ButtonLink } from '../../components/ui/ButtonLink.tsx'
import { FilterLinks } from '../../components/ui/FilterLinks.tsx'
import { useAutoRefresh } from '../../hooks/useAutoRefresh.ts'
import type { ordersLoader } from './OrdersPage.data.ts'
import styles from './OrdersPage.module.css'

const STATUSES = Object.entries(STATUS_LABELS).map(([id, name]) => ({ id, name }))

export function OrdersPage() {
  const { orders, nextBefore } = useLoaderData<typeof ordersLoader>()
  const [params] = useSearchParams()
  const status = params.get('status')
  useAutoRefresh()

  const older = new URLSearchParams(params)
  older.set('before', String(nextBefore))

  return (
    <div className={styles.page}>
      <title>الأوردرات | كيلو وربع</title>
      <h1>الأوردرات</h1>
      <FilterLinks label="فلتر الحالة" param="status" options={STATUSES} selectedId={status} />
      {orders.length === 0 ? (
        <p>{status ? 'مفيش أوردرات بالحالة دي.' : 'لسه مفيش أوردرات. أول أوردر هيظهر هنا لوحده.'}</p>
      ) : (
        <ul className={styles.list}>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
      )}
      {nextBefore !== null && (
        <div>
          <ButtonLink variant="secondary" to={`?${older.toString()}`}>
            أوردرات أقدم
          </ButtonLink>
        </div>
      )}
    </div>
  )
}
