import type { Order } from '../../api/orders.ts'
import styles from './OrderDelivery.module.css'

export function OrderDelivery({ order }: { order: Order }) {
  return (
    <section className={styles.delivery}>
      <h2>{order.customerName}</h2>
      <a href={`tel:${order.contactPhone}`} className={styles.phone}>
        اتصل: <bdi dir="ltr">{order.contactPhone}</bdi>
      </a>
      <p>
        {order.deliveryAreaName}، {order.deliveryAddress}
      </p>
      {order.notes && (
        <p className={styles.notes}>
          <strong>ملاحظات:</strong> {order.notes}
        </p>
      )}
    </section>
  )
}
