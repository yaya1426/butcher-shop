import { Form } from 'react-router'
import { Button } from '../ui/Button.tsx'
import styles from './DemoLogin.module.css'

type Props = { account: { email: string; password: string }; isPending: boolean }

/** Shows the public account of the demo, and logs in with it in one press. */
export function DemoLogin({ account, isPending }: Props) {
  return (
    <Form method="post" replace className={styles.demo}>
      <h2 className={styles.title}>حساب تجريبي</h2>
      <dl className={styles.details}>
        <dt>الإيميل</dt>
        <dd>
          <bdi dir="ltr">{account.email}</bdi>
        </dd>
        <dt>الباسورد</dt>
        <dd>
          <bdi dir="ltr">{account.password}</bdi>
        </dd>
      </dl>
      <input type="hidden" name="email" value={account.email} />
      <input type="hidden" name="password" value={account.password} />
      <Button type="submit" variant="secondary" isPending={isPending}>
        ادخل بالحساب التجريبي
      </Button>
    </Form>
  )
}
