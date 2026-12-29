import { Link, useActionData, useLoaderData, useLocation, useNavigation } from 'react-router'
import { DemoLogin } from '../../components/auth/DemoLogin.tsx'
import { LoginForm } from '../../components/auth/LoginForm.tsx'
import type { loginAction, loginLoader } from './LoginPage.data.ts'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { demoAccount } = useLoaderData<typeof loginLoader>()
  const result = useActionData<typeof loginAction>()
  const isPending = useNavigation().state !== 'idle'
  const { search } = useLocation()

  return (
    <div className={styles.card}>
      <title>دخول | كيلو وربع</title>
      <h1>دخول</h1>
      {demoAccount && <DemoLogin account={demoAccount} isPending={isPending} />}
      <LoginForm error={result?.error} isPending={isPending} />
      <p>
        أول مرة هنا؟{' '}
        <Link to={`/register${search}`} className={styles.link}>
          اعمل حساب
        </Link>
      </p>
    </div>
  )
}
