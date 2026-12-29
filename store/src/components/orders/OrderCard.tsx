import { Link } from 'react-router'
import type { Order } from '../../api/orders.ts'
import { formatDateTime } from '../../lib/dates.ts'
import { formatMoney } from '../../lib/money.ts'
import styles from './OrderCard.module.css'
import { STATUS_LABELS } from './status.ts'

export function OrderCard({ order }: { order: Order }) {
  return (
    <li className={styles.card}>
      <div className={styles.heading}>
        <h2 className={styles.number}>
          <Link to={`/orders/${order.id}`} className={styles.link}>
            أوردر رقم {order.id}
          </Link>
        </h2>
        <span className={styles.status}>{STATUS_LABELS[order.status]}</span>
      </div>
      <p>{order.items.map(({ name }) => name).join('، ')}</p>
      <p className={styles.details}>
        <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
        <strong>{formatMoney(order.totalPiasters)}</strong>
      </p>
    </li>
  )
}
