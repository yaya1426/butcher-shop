import { useActionData, useNavigation } from 'react-router'
import { LoginForm } from '../../components/auth/LoginForm.tsx'
import type { loginAction } from './LoginPage.data.ts'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const result = useActionData<typeof loginAction>()
  const { state } = useNavigation()

  return (
    <main className={styles.page}>
      <title>دخول | كيلو وربع</title>
      <div className={styles.card}>
        <h1 className={styles.title}>كيلو وربع</h1>
        <p className={styles.subtitle}>إدارة المتجر</p>
        <LoginForm error={result?.error} isPending={state !== 'idle'} />
      </div>
    </main>
  )
}
