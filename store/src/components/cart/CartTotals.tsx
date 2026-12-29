import { formatMoney } from '../../lib/money.ts'
import styles from './CartTotals.module.css'

type Props = { itemsPiasters: number; deliveryPiasters: number | null; isEstimate: boolean }

export function CartTotals({ itemsPiasters, deliveryPiasters, isEstimate }: Props) {
  return (
    <div className={styles.totals}>
      <dl className={styles.lines}>
        <div>
          <dt>اللحمة</dt>
          <dd>{formatMoney(itemsPiasters)}</dd>
        </div>
        {deliveryPiasters !== null && (
          <div>
            <dt>التوصيل</dt>
            <dd>{deliveryPiasters === 0 ? 'مجاني' : formatMoney(deliveryPiasters)}</dd>
          </div>
        )}
        <div className={styles.total}>
          <dt>{isEstimate ? 'الإجمالي التقريبي' : 'الإجمالي النهائي'}</dt>
          <dd>{formatMoney(itemsPiasters + (deliveryPiasters ?? 0))}</dd>
        </div>
      </dl>
      {isEstimate && <p className={styles.hint}>النهائي بيتحدد بعد التقطيع والوزن الفعلي.</p>}
    </div>
  )
}
