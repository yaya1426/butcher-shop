import { Form, NavLink } from 'react-router'
import { Button } from '../ui/Button.tsx'
import styles from './AdminHeader.module.css'

const PAGES = [
  { to: '/orders', label: 'الأوردرات' },
  { to: '/products', label: 'الأصناف' },
  { to: '/catalog', label: 'الكتالوج' },
  { to: '/settings', label: 'الإعدادات' },
]

type Props = { userName: string; isLoggingOut: boolean }

export function AdminHeader({ userName, isLoggingOut }: Props) {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <span className={styles.brand}>كيلو وربع</span>
        <span className={styles.user}>{userName}</span>
        <Form method="post" action="/logout">
          <Button type="submit" variant="secondary" isPending={isLoggingOut}>
            خروج
          </Button>
        </Form>
      </div>
      <nav aria-label="صفحات الإدارة" className={styles.nav}>
        {PAGES.map((page) => (
          <NavLink key={page.to} to={page.to} className={styles.link}>
            {page.label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
