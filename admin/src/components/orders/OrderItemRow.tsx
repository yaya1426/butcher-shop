import type { ReactNode } from 'react'
import type { OrderItem } from '../../api/orders.ts'
import { formatMoney } from '../../lib/money.ts'
import { formatWeight } from '../../lib/weight.ts'
import styles from './OrderItemRow.module.css'

/** The children are for weighing it, while the order is being prepared. */
export function OrderItemRow({ item, children }: { item: OrderItem; children?: ReactNode }) {
  return (
    <li className={styles.item}>
      <div className={styles.line}>
        <strong>{item.name}</strong>
        <strong>{formatMoney(item.lineTotalPiasters)}</strong>
      </div>
      <p className={styles.details}>
        طلب {formatWeight(item.orderedWeightGrams)}
        {item.actualWeightGrams !== null && !children && `، والوزن الفعلي ${formatWeight(item.actualWeightGrams)}`}
        {`، بسعر ${formatMoney(item.pricePerKgPiasters)} للكيلو`}
      </p>
      {children}
    </li>
  )
}
