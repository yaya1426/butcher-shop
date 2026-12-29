import type { LoaderFunctionArgs } from 'react-router'
import { fetchUserOrLogIn } from '../../api/auth.ts'
import { fetchOrders } from '../../api/orders.ts'

export async function ordersLoader({ request }: LoaderFunctionArgs) {
  await fetchUserOrLogIn(request)
  return fetchOrders(new URL(request.url).searchParams.get('before'), request.signal)
}
