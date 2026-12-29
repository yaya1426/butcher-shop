import type { ReactNode } from 'react'
import styles from './PageMessage.module.css'

type Props = {
  children: ReactNode
  /** Screen readers read an error out as soon as it appears. */
  isError?: boolean
}

/** Takes the place of a page that has nothing else to show. */
export function PageMessage({ children, isError = false }: Props) {
  return (
    <div role={isError ? 'alert' : undefined} className={styles.message}>
      {children}
    </div>
  )
}
