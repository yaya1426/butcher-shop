import { Link } from 'react-router'
import type { Label } from '../../api/catalog.ts'
import styles from './FilterRow.module.css'

type Props = {
  title: string
  options: Label[]
  selectedId: string | null
  /** The address that shows one choice, or all of them for null. */
  linkTo: (id: number | null) => string
}

/** Links, so that a choice can be shared and the back button works. */
export function FilterRow({ title, options, selectedId, linkTo }: Props) {
  return (
    <nav aria-label={title} className={styles.row}>
      <span className={styles.title}>{title}</span>
      <Link to={linkTo(null)} preventScrollReset className={styles.option} aria-current={selectedId === null}>
        الكل
      </Link>
      {options.map(({ id, name }) => (
        <Link
          key={id}
          to={linkTo(id)}
          preventScrollReset
          className={styles.option}
          aria-current={selectedId === String(id)}
        >
          {name}
        </Link>
      ))}
    </nav>
  )
}
