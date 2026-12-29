import type { StoreInfo } from '../../api/store-info.ts'
import { formatMoney } from '../../lib/money.ts'
import styles from './StoreFooter.module.css'

export function StoreFooter({ info }: { info: StoreInfo }) {
  const { areas, contactPhone, deliveryFeePiasters } = info
  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        {areas.length > 0 && <p>بنوصل: {areas.map(({ name }) => name).join('، ')}</p>}
        {deliveryFeePiasters !== null && (
          <p>التوصيل: {deliveryFeePiasters === 0 ? 'مجاني' : formatMoney(deliveryFeePiasters)}، والدفع كاش عند الاستلام</p>
        )}
        {contactPhone && (
          <a href={`tel:${contactPhone}`} className={styles.phone}>
            كلمنا: <bdi dir="ltr">{contactPhone}</bdi>
          </a>
        )}
      </div>
    </footer>
  )
}
