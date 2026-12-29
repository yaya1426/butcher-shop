import styles from './ErrorMessage.module.css'

/** Read out by screen readers as soon as it appears. */
export function ErrorMessage({ children }: { children: string }) {
  return (
    <p role="alert" className={styles.message}>
      {children}
    </p>
  )
}
