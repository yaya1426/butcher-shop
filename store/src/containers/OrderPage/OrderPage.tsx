import { useState } from 'react'
import { Form, Link, useActionData, useLoaderData, useNavigation, useSearchParams } from 'react-router'
import { CartTotals } from '../../components/cart/CartTotals.tsx'
import { OrderItems } from '../../components/orders/OrderItems.tsx'
import { OrderProgress } from '../../components/orders/OrderProgress.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { FormActions } from '../../components/ui/FormActions.tsx'
import { SuccessMessage } from '../../components/ui/SuccessMessage.tsx'
import { useAutoRefresh } from '../../hooks/useAutoRefresh.ts'
import { formatDateTime } from '../../lib/dates.ts'
import type { cancelOrderAction, orderLoader } from './OrderPage.data.ts'
import styles from './OrderPage.module.css'

export function OrderPage() {
  const { order } = useLoaderData<typeof orderLoader>()
  const result = useActionData<typeof cancelOrderAction>()
  const isPending = useNavigation().formMethod === 'POST'
  const [isAsking, setIsAsking] = useState(false)
  const [params] = useSearchParams()
  useAutoRefresh()
  const canCancel = order.status === 'new'

  return (
    <div className={styles.page}>
      <title>{`أوردر رقم ${order.id} | كيلو وربع`}</title>
      <div>
        <Link to="/orders" className={styles.back}>
          كل أوردراتي
        </Link>
        <h1>أوردر رقم {order.id}</h1>
        <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
      </div>
      {params.has('placed') && canCancel && (
        <SuccessMessage>أوردرك وصلنا. هنكلمك نتفق على ميعاد التوصيل.</SuccessMessage>
      )}
      <OrderProgress status={order.status} />
      {result?.error && !isPending && <ErrorMessage>{result.error}</ErrorMessage>}
      <OrderItems items={order.items} />
      <CartTotals
        itemsPiasters={order.totalPiasters - order.deliveryFeePiasters}
        deliveryPiasters={order.deliveryFeePiasters}
        isEstimate={!order.isTotalFinal}
      />
      <section className={styles.delivery}>
        <h2>التوصيل</h2>
        <p>
          {order.deliveryAreaName}، {order.deliveryAddress}
        </p>
        <p>
          <bdi dir="ltr">{order.contactPhone}</bdi>
        </p>
        {order.notes && <p>ملاحظات: {order.notes}</p>}
      </section>
      {canCancel && (
        <div>
          <Button variant="secondary" onClick={() => setIsAsking(true)}>
            إلغاء الأوردر
          </Button>
        </div>
      )}
      {canCancel && isAsking && (
        <Dialog title="تلغي الأوردر؟" onClose={() => setIsAsking(false)}>
          <Form method="post" onSubmit={() => setIsAsking(false)} className={styles.question}>
            <p>مش هينفع ترجعه، بس تقدر تطلب من جديد.</p>
            <FormActions>
              <Button type="submit">أيوه، الغيه</Button>
              <Button variant="secondary" onClick={() => setIsAsking(false)}>
                لأ، سيبه
              </Button>
            </FormActions>
          </Form>
        </Dialog>
      )}
    </div>
  )
}
