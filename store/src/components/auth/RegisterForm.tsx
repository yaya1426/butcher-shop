import { Form } from 'react-router'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './LoginForm.module.css'

type Props = { error?: string | undefined; isPending: boolean }

export function RegisterForm({ error, isPending }: Props) {
  return (
    <Form method="post" replace className={styles.form}>
      <TextField label="الاسم" name="name" autoComplete="name" maxLength={100} required />
      <TextField label="رقم الموبايل" name="phone" type="tel" autoComplete="tel" dir="ltr" maxLength={30} required />
      <TextField label="الإيميل" name="email" type="email" autoComplete="username" dir="ltr" maxLength={254} required />
      <TextField
        label="الباسورد (8 حروف على الأقل)"
        name="password"
        type="password"
        autoComplete="new-password"
        dir="ltr"
        minLength={8}
        required
      />
      <p>احفظ الباسورد عندك، لأنه ما بيترجعش لو اتنسى.</p>
      {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
      <Button type="submit" isPending={isPending}>
        {isPending ? 'بيسجل…' : 'اعمل الحساب'}
      </Button>
    </Form>
  )
}
