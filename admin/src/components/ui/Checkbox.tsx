import type { ComponentProps } from 'react'
import styles from './Checkbox.module.css'

type Props = Omit<ComponentProps<'input'>, 'type' | 'className'> & { label: string }

export function Checkbox({ label, ...props }: Props) {
  return (
    <label className={styles.field}>
      <input {...props} type="checkbox" className={styles.input} />
      {label}
    </label>
  )
}
