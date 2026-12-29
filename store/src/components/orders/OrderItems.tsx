import type { OrderItem } from '../../api/orders.ts'
import { formatMoney } from '../../lib/money.ts'
import { formatWeight } from '../../lib/weight.ts'
import styles from './OrderItems.module.css'

export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className={styles.items}>
      {items.map((item) => (
        <li key={item.id} className={styles.item}>
          <div className={styles.details}>
            <strong>{item.name}</strong>
            <p>طلبت {formatWeight(item.orderedWeightGrams)}</p>
            {item.actualWeightGrams !== null && <p>الوزن الفعلي {formatWeight(item.actualWeightGrams)}</p>}
          </div>
          <span>{formatMoney(item.lineTotalPiasters)}</span>
        </li>
      ))}
    </ul>
  )
}
