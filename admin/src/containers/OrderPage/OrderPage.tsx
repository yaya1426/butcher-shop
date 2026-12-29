import { useState } from 'react'
import { Form, Link, useActionData, useLoaderData, useNavigation } from 'react-router'
import { OrderDelivery } from '../../components/orders/OrderDelivery.tsx'
import { OrderItemRow } from '../../components/orders/OrderItemRow.tsx'
import { OrderTotals } from '../../components/orders/OrderTotals.tsx'
import { NEXT_STEP } from '../../components/orders/status.ts'
import { StatusBadge } from '../../components/orders/StatusBadge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { FormActions } from '../../components/ui/FormActions.tsx'
import { useAutoRefresh } from '../../hooks/useAutoRefresh.ts'
import { formatDateTime } from '../../lib/dates.ts'
import { formatMoney } from '../../lib/money.ts'
import { ItemWeightForm } from './ItemWeightForm.tsx'
import type { orderAction, orderLoader } from './OrderPage.data.ts'
import styles from './OrderPage.module.css'

export function OrderPage() {
  const { order } = useLoaderData<typeof orderLoader>()
  const result = useActionData<typeof orderAction>()
  const isPending = useNavigation().formMethod === 'POST'
  const [question, setQuestion] = useState<'delivered' | 'cancel' | null>(null)
  useAutoRefresh()
  const next = NEXT_STEP[order.status]
  const close = () => setQuestion(null)
  const needsWeights = order.status === 'preparing' && !order.isTotalFinal

  return (
    <div className={styles.page}>
      <title>{`أوردر رقم ${order.id} | كيلو وربع`}</title>
      <div>
        <Link to="/orders" className={styles.back}>
          كل الأوردرات
        </Link>
        <div className={styles.heading}>
          <h1>أوردر رقم {order.id}</h1>
          <StatusBadge status={order.status} />
        </div>
        <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
      </div>
      <OrderDelivery order={order} />
      <ul className={styles.items}>
        {order.items.map((item) => (
          <OrderItemRow key={item.id} item={item}>
            {order.status === 'preparing' && <ItemWeightForm item={item} />}
          </OrderItemRow>
        ))}
      </ul>
      <OrderTotals order={order} />
      {result?.error && !isPending && <ErrorMessage>{result.error}</ErrorMessage>}
      {needsWeights && <p>سجل الوزن الفعلي لكل صنف، وبعدها تقدر تخرج الأوردر للتوصيل.</p>}
      {next && (
        <FormActions>
          {next.status === 'delivered' ? (
            <Button isPending={isPending} onClick={() => setQuestion('delivered')}>
              {next.label}
            </Button>
          ) : (
            <Form method="post">
              <input type="hidden" name="status" value={next.status} />
              <Button type="submit" isPending={isPending} disabled={needsWeights}>
                {next.label}
              </Button>
            </Form>
          )}
          <Button variant="secondary" disabled={isPending} onClick={() => setQuestion('cancel')}>
            إلغاء الأوردر
          </Button>
        </FormActions>
      )}
      {next?.status === 'delivered' && question === 'delivered' && (
        <Dialog title={`أوردر رقم ${order.id} اتسلم؟`} onClose={close}>
          <Form method="post" onSubmit={close} className={styles.question}>
            <input type="hidden" name="status" value="delivered" />
            <p>المبلغ {formatMoney(order.totalPiasters)}. بعد كده مش هينفع يتلغى أو يتعدل.</p>
            <FormActions>
              <Button type="submit">أيوه، اتسلم</Button>
              <Button variant="secondary" onClick={close}>
                لسه
              </Button>
            </FormActions>
          </Form>
        </Dialog>
      )}
      {next && question === 'cancel' && (
        <Dialog title={`تلغي أوردر رقم ${order.id}؟`} onClose={close}>
          <Form method="post" onSubmit={close} className={styles.question}>
            <input type="hidden" name="cancel" value="yes" />
            <p>الكمية هترجع للمخزون، ومش هينفع ترجع الأوردر.</p>
            <FormActions>
              <Button type="submit">أيوه، الغيه</Button>
              <Button variant="secondary" onClick={close}>
                لأ، سيبه
              </Button>
            </FormActions>
          </Form>
        </Dialog>
      )}
    </div>
  )
}
