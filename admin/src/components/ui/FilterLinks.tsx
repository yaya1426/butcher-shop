import { Link } from 'react-router'
import styles from './FilterLinks.module.css'

type Props = {
  label: string
  /** The name of the choice in the address. */
  param: string
  options: { id: number | string; name: string }[]
  selectedId: string | null
}

/** Links, so that the choice stays after a refresh and the back button works. */
export function FilterLinks({ label, param, options, selectedId }: Props) {
  return (
    <nav aria-label={label} className={styles.filter}>
      <Link to="?" className={styles.option} aria-current={selectedId === null}>
        الكل
      </Link>
      {options.map(({ id, name }) => (
        <Link key={id} to={`?${param}=${id}`} className={styles.option} aria-current={selectedId === String(id)}>
          {name}
        </Link>
      ))}
    </nav>
  )
}
