import { Link } from 'react-router'
import type { Order } from '../../api/orders.ts'
import { formatDateTime } from '../../lib/dates.ts'
import { formatMoney } from '../../lib/money.ts'
import { formatWeight } from '../../lib/weight.ts'
import styles from './OrderCard.module.css'
import { StatusBadge } from './StatusBadge.tsx'

export function OrderCard({ order }: { order: Order }) {
  return (
    <li className={styles.card}>
      <div className={styles.line}>
        <h2 className={styles.number}>
          <Link to={`/orders/${order.id}`} className={styles.link}>
            أوردر رقم {order.id}
          </Link>
        </h2>
        <StatusBadge status={order.status} />
      </div>
      <p>
        {order.customerName}، {order.deliveryAreaName}
      </p>
      <p className={styles.items}>
        {order.items
          .map((item) => `${item.name} ${formatWeight(item.actualWeightGrams ?? item.orderedWeightGrams)}`)
          .join('، ')}
      </p>
      <p className={styles.line}>
        <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
        <strong>{formatMoney(order.totalPiasters)}</strong>
      </p>
    </li>
  )
}
