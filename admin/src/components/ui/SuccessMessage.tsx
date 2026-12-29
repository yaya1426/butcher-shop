import styles from './SuccessMessage.module.css'

export function SuccessMessage({ children }: { children: string | undefined }) {
  return <output className={styles.message}>{children}</output>
}
