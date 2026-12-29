import type { ComponentProps } from 'react'
import styles from './Button.module.css'

type Props = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary'
  /** While its work is running the button shows that and cannot be pressed again. */
  isPending?: boolean
}

export function Button({ variant = 'primary', isPending = false, type = 'button', ...props }: Props) {
  return (
    <button
      {...props}
      type={type}
      disabled={isPending || props.disabled}
      aria-busy={isPending}
      className={`${styles.button} ${styles[variant]}`}
    />
  )
}
