import { type ComponentProps, useId } from 'react'
import styles from './TextField.module.css'

type Props = Omit<ComponentProps<'select'>, 'id' | 'className'> & {
  label: string
  options: { id: number; name: string }[]
}

/** Starts on an empty choice, so that nothing is picked by accident. */
export function Select({ label, options, ...props }: Props) {
  const id = useId()
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select defaultValue="" {...props} id={id} className={styles.input}>
        <option value="" disabled>
          اختار…
        </option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  )
}
