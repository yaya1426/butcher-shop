import type { Order } from '../../api/orders.ts'
import { formatMoney } from '../../lib/money.ts'
import styles from './OrderTotals.module.css'

export function OrderTotals({ order }: { order: Order }) {
  return (
    <dl className={styles.totals}>
      <div>
        <dt>التوصيل</dt>
        <dd>{formatMoney(order.deliveryFeePiasters)}</dd>
      </div>
      <div className={styles.total}>
        <dt>{order.isTotalFinal ? 'المطلوب من العميل' : 'الإجمالي التقريبي'}</dt>
        <dd>{formatMoney(order.totalPiasters)}</dd>
      </div>
    </dl>
  )
}
