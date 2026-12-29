import type { StockMovement } from '../../api/stock.ts'
import { formatDateTime } from '../../lib/dates.ts'
import { formatWeightChange } from '../../lib/weight.ts'
import { REASON_LABELS } from './reasons.ts'
import styles from './StockMovementsList.module.css'

export function StockMovementsList({ movements }: { movements: StockMovement[] }) {
  return (
    <ul className={styles.list}>
      {movements.map(({ id, reason, changeGrams, createdAt, userName }) => (
        <li key={id} className={styles.movement}>
          <span className={styles.reason}>{REASON_LABELS[reason]}</span>
          <span className={changeGrams < 0 ? styles.out : styles.in}>{formatWeightChange(changeGrams)}</span>
          <span className={styles.details}>
            <time dateTime={createdAt}>{formatDateTime(createdAt)}</time>، {userName}
          </span>
        </li>
      ))}
    </ul>
  )
}
