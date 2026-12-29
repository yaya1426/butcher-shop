import { type ComponentProps, useId } from 'react'
import styles from './TextField.module.css'

type Props = Omit<ComponentProps<'textarea'>, 'id' | 'className'> & { label: string }

export function TextArea({ label, ...props }: Props) {
  const id = useId()
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <textarea rows={3} {...props} id={id} className={styles.input} />
    </div>
  )
}
