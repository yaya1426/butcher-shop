import { Form, Link, NavLink } from 'react-router'
import styles from './StoreHeader.module.css'

type Props = { userName: string | null; cartCount: number }

export function StoreHeader({ userName, cartCount }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link to="/" className={styles.brand}>
          كيلو وربع
        </Link>
        <nav aria-label="الموقع" className={styles.nav}>
          {userName === null ? (
            <NavLink to="/login" className={styles.link}>
              دخول
            </NavLink>
          ) : (
            <NavLink to="/orders" className={styles.link}>
              أوردراتي
            </NavLink>
          )}
          <NavLink to="/cart" className={`${styles.link} ${styles.cart}`} aria-label={`السلة، فيها ${cartCount}`}>
            السلة
            {cartCount > 0 && <span className={styles.count}>{cartCount}</span>}
          </NavLink>
        </nav>
      </div>
      {userName !== null && (
        <Form method="post" action="/logout" className={styles.user}>
          <span className={styles.name}>أهلًا {userName}</span>
          <button type="submit" className={styles.logout}>
            خروج
          </button>
        </Form>
      )}
    </header>
  )
}
