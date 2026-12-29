import { Link, useActionData, useLocation, useNavigation } from 'react-router'
import { RegisterForm } from '../../components/auth/RegisterForm.tsx'
import type { registerAction } from './LoginPage.data.ts'
import styles from './LoginPage.module.css'

export function RegisterPage() {
  const result = useActionData<typeof registerAction>()
  const { state } = useNavigation()
  const { search } = useLocation()

  return (
    <div className={styles.card}>
      <title>حساب جديد | كيلو وربع</title>
      <h1>حساب جديد</h1>
      <RegisterForm error={result?.error} isPending={state !== 'idle'} />
      <p>
        عندك حساب؟{' '}
        <Link to={`/login${search}`} className={styles.link}>
          ادخل
        </Link>
      </p>
    </div>
  )
}
