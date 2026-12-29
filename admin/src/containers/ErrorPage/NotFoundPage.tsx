import { Link } from 'react-router'
import { PageMessage } from '../../components/ui/PageMessage.tsx'

export function NotFoundPage() {
  return (
    <PageMessage>
      <h1>الصفحة مش موجودة</h1>
      <Link to="/">ارجع للرئيسية</Link>
    </PageMessage>
  )
}
