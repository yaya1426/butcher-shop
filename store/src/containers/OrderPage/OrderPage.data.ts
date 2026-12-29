import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { toActionError } from '../../api/action-error.ts'
import { fetchUserOrLogIn } from '../../api/auth.ts'
import { ApiError } from '../../api/client.ts'
import { cancelOrder, fetchOrder } from '../../api/orders.ts'

export async function orderLoader({ request, params }: LoaderFunctionArgs) {
  await fetchUserOrLogIn(request)
  return { order: await fetchOrder(params.id ?? '', request.signal) }
}

export async function cancelOrderAction({ params }: ActionFunctionArgs) {
  try {
    await cancelOrder(params.id ?? '')
    return { error: undefined }
  } catch (error) {
    // Without an error status the page loads again, and shows the status it has now.
    if (error instanceof ApiError && error.code === 'ORDER_CHANGED') return { error: error.message }
    return toActionError(error)
  }
}
