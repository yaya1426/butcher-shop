import { Outlet, useLoaderData, useNavigation } from 'react-router'
import { AdminHeader } from '../../components/layout/AdminHeader.tsx'
import type { adminLayoutLoader } from './AdminLayout.data.ts'
import styles from './AdminLayout.module.css'

export function AdminLayout() {
  const { user } = useLoaderData<typeof adminLayoutLoader>()
  const navigation = useNavigation()

  return (
    <>
      <AdminHeader userName={user.name} isLoggingOut={navigation.formAction === '/logout'} />
      <main className={styles.main} aria-busy={navigation.state === 'loading'}>
        <Outlet />
      </main>
    </>
  )
}
