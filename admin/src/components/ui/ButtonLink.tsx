import { Link, type LinkProps } from 'react-router'
import styles from './Button.module.css'

type Props = Omit<LinkProps, 'className'> & { variant?: 'primary' | 'secondary' }

export function ButtonLink({ variant = 'primary', ...props }: Props) {
  return <Link {...props} className={`${styles.button} ${styles.link} ${styles[variant]}`} />
}
