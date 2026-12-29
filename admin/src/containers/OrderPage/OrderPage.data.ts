import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { formError, toActionError } from '../../api/action-error.ts'
import { ApiError } from '../../api/client.ts'
import { cancelOrder, fetchOrder, moveOrder, saveItemWeight } from '../../api/orders.ts'
import { readText } from '../../lib/form.ts'
import { parseKilos } from '../../lib/weight.ts'

export async function orderLoader({ request, params }: LoaderFunctionArgs) {
  return { order: await fetchOrder(params.id ?? '', request.signal) }
}

/** One of the page's buttons: the next status, a cancellation, or the weight of an item. */
export async function orderAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  const id = params.id ?? ''
  try {
    if (form.has('itemId')) {
      const weightGrams = parseKilos(readText(form, 'weight'))
      if (!weightGrams) return formError('اكتب الوزن بالكيلو وأكبر من صفر. مثلًا 1.25')
      await saveItemWeight(id, readText(form, 'itemId'), weightGrams)
    } else if (form.has('cancel')) {
      await cancelOrder(id)
    } else {
      await moveOrder(id, readText(form, 'status'))
    }
    return { error: undefined }
  } catch (error) {
    // Without an error status the page loads again, and shows the status it has now.
    if (error instanceof ApiError && error.code === 'ORDER_CHANGED') return { error: error.message }
    return toActionError(error)
  }
}
