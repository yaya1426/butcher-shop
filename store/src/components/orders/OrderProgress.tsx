import type { OrderStatus } from '../../api/orders.ts'
import styles from './OrderProgress.module.css'
import { STATUS_LABELS, STEPS } from './status.ts'

export function OrderProgress({ status }: { status: OrderStatus }) {
  if (status === 'cancelled') return <p className={styles.cancelled}>الأوردر ده اتلغى</p>
  const current = STEPS.indexOf(status)
  return (
    <ol className={styles.steps}>
      {STEPS.map((step, index) => (
        <li key={step} className={styles.step} data-done={index <= current} aria-current={index === current && 'step'}>
          {STATUS_LABELS[step]}
        </li>
      ))}
    </ol>
  )
}
