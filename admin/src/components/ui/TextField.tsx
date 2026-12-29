import { type ComponentProps, useId } from 'react'
import styles from './TextField.module.css'

type Props = Omit<ComponentProps<'input'>, 'id' | 'className'> & { label: string }

export function TextField({ label, ...props }: Props) {
  const id = useId()
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input {...props} id={id} className={styles.input} />
    </div>
  )
}
