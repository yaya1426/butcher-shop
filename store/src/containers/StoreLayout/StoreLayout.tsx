import { Outlet, ScrollRestoration, useLoaderData, useNavigation } from 'react-router'
import { StoreFooter } from '../../components/layout/StoreFooter.tsx'
import { StoreHeader } from '../../components/layout/StoreHeader.tsx'
import { useCart } from '../../hooks/useCart.ts'
import type { storeLoader } from './StoreLayout.data.ts'
import styles from './StoreLayout.module.css'

export function StoreLayout() {
  const { user, info } = useLoaderData<typeof storeLoader>()
  const { state } = useNavigation()
  return (
    <div className={styles.page}>
      <StoreHeader userName={user?.name ?? null} cartCount={useCart().length} />
      {!info.ordersOpen && <p className={styles.closed}>الطلب من الموقع مقفول دلوقتي. تقدر تتفرج وتجهز سلتك.</p>}
      <main className={styles.main} aria-busy={state === 'loading'}>
        <Outlet />
      </main>
      <StoreFooter info={info} />
      <ScrollRestoration />
    </div>
  )
}
