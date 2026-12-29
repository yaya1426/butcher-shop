import { type ActionFunctionArgs, type LoaderFunctionArgs, redirect } from 'react-router'
import { toActionError } from '../../api/action-error.ts'
import { fetchUserOrLogIn } from '../../api/auth.ts'
import { fetchProducts } from '../../api/catalog.ts'
import { ApiError } from '../../api/client.ts'
import { placeOrder } from '../../api/orders.ts'
import { clearCart, readCart } from '../../lib/cart-storage.ts'
import { readText } from '../../lib/form.ts'
import { endOrderRequest, readOrderRequest } from '../../lib/order-request.ts'

const UNCLEAR = new Set(['OFFLINE', 'UNEXPECTED', 'NOT_LOGGED_IN'])
const OUTDATED = new Set(['OUT_OF_STOCK', 'ORDERS_CLOSED', 'NOT_FOUND'])

export async function checkoutLoader({ request }: LoaderFunctionArgs) {
  const user = await fetchUserOrLogIn(request)
  return { user, products: await fetchProducts(request.signal) }
}

export async function checkoutAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    const order = await placeOrder({
      requestId: readOrderRequest(),
      items: readCart(),
      contactPhone: readText(form, 'contactPhone'),
      deliveryAreaId: Number(readText(form, 'deliveryAreaId')),
      deliveryAddress: readText(form, 'deliveryAddress'),
      notes: readText(form, 'notes'),
    })
    clearCart()
    endOrderRequest()
    return redirect(`/orders/${order.id}?placed`)
  } catch (error) {
    // Without a clear answer the order may have been made, so its id stays for the next try.
    if (error instanceof ApiError && !UNCLEAR.has(error.code)) endOrderRequest()
    // Without an error status the page loads again, with what the shop offers now.
    if (error instanceof ApiError && OUTDATED.has(error.code)) return { error: error.message }
    return toActionError(error)
  }
}
