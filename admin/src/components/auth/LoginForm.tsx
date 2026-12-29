import { Form } from 'react-router'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './LoginForm.module.css'

type Props = { error?: string | undefined; isPending: boolean }

export function LoginForm({ error, isPending }: Props) {
  return (
    <Form method="post" replace className={styles.form}>
      <TextField label="الإيميل" name="email" type="email" autoComplete="username" dir="ltr" maxLength={254} required />
      <TextField
        label="الباسورد"
        name="password"
        type="password"
        autoComplete="current-password"
        dir="ltr"
        required
      />
      {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
      <Button type="submit" isPending={isPending}>
        {isPending ? 'بيدخل…' : 'دخول'}
      </Button>
    </Form>
  )
}
