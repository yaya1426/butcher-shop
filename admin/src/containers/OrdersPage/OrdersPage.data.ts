import type { LoaderFunctionArgs } from 'react-router'
import { fetchOrders } from '../../api/orders.ts'

export async function ordersLoader({ request }: LoaderFunctionArgs) {
  return fetchOrders(new URL(request.url).searchParams, request.signal)
}
