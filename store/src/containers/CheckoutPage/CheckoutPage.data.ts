import { type ActionFunctionArgs, type LoaderFunctionArgs, redirect } from 'react-router'
import { toActionError } from '../../api/action-error.ts'
import { fetchUserOrLogIn } from '../../api/auth.ts'
import { fetchProducts } from '../../api/catalog.ts'
import { placeOrder } from '../../api/orders.ts'
import { clearCart, readCart } from '../../lib/cart-storage.ts'
import { readText } from '../../lib/form.ts'

export async function checkoutLoader({ request }: LoaderFunctionArgs) {
  const user = await fetchUserOrLogIn(request)
  return { user, products: await fetchProducts(request.signal) }
}

export async function checkoutAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    const order = await placeOrder({
      requestId: readText(form, 'requestId'),
      items: readCart(),
      contactPhone: readText(form, 'contactPhone'),
      deliveryAreaId: Number(readText(form, 'deliveryAreaId')),
      deliveryAddress: readText(form, 'deliveryAddress'),
      notes: readText(form, 'notes'),
    })
    clearCart()
    return redirect(`/orders/${order.id}?placed`)
  } catch (error) {
    return toActionError(error)
  }
}
