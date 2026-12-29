import { Link } from 'react-router'
import type { Label } from '../../api/catalog.ts'
import styles from './CategoryFilter.module.css'

type Props = { categories: Label[]; selectedId: string | null }

/** Links, so that the choice stays after a refresh and the back button works. */
export function CategoryFilter({ categories, selectedId }: Props) {
  return (
    <nav aria-label="فلتر الكاتيجوري" className={styles.filter}>
      <Link to="?" className={styles.option} aria-current={selectedId === null}>
        الكل
      </Link>
      {categories.map(({ id, name }) => (
        <Link key={id} to={`?category=${id}`} className={styles.option} aria-current={selectedId === String(id)}>
          {name}
        </Link>
      ))}
    </nav>
  )
}
