import { useFetcher } from 'react-router'
import type { OrderItem } from '../../api/orders.ts'
import { WeightField } from '../../components/orders/WeightField.tsx'
import type { orderAction } from './OrderPage.data.ts'

/** Each item is saved apart from the others, and keeps its own error. */
export function ItemWeightForm({ item }: { item: OrderItem }) {
  const fetcher = useFetcher<typeof orderAction>()
  return (
    <fetcher.Form method="post">
      <WeightField item={item} error={fetcher.data?.error} isPending={fetcher.state !== 'idle'} />
    </fetcher.Form>
  )
}
