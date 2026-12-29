import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { formError, toActionError } from '../../api/action-error.ts'
import { fetchProduct } from '../../api/catalog.ts'
import { ApiError } from '../../api/client.ts'
import { fetchStockMovements, recordStockChange } from '../../api/stock.ts'
import { readText } from '../../lib/form.ts'
import { formatWeight, formatWeightChange, parseKilos } from '../../lib/weight.ts'

export async function productStockLoader({ request, params }: LoaderFunctionArgs) {
  const id = params.id ?? ''
  const before = new URL(request.url).searchParams.get('before')
  const [product, history] = await Promise.all([
    fetchProduct(id, request.signal),
    fetchStockMovements(id, before, request.signal),
  ])
  return { product, ...history }
}

export async function productStockAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  const reason = readText(form, 'reason')
  const grams = parseKilos(readText(form, 'kilos'))
  if (grams === null || (grams === 0 && reason !== 'correction')) {
    return formError('اكتب الوزن بالكيلو وبالأرقام، وبحد أقصى 3 أرقام بعد العلامة. مثلًا 20 أو 18.5')
  }
  try {
    const { changeGrams, stockGrams } = await recordStockChange(
      Number(params.id),
      reason === 'correction'
        ? { reason, countedGrams: grams, shownGrams: Number(readText(form, 'shownGrams')) }
        : { reason: reason === 'waste' ? 'waste' : 'restock', grams },
    )
    const message = changeGrams
      ? `اتسجل ${formatWeightChange(changeGrams)}، والرصيد بقى ${formatWeight(stockGrams)}.`
      : 'مفيش فرق عن الرصيد المسجل، فما اتسجلش حاجة.'
    return { message, savedAt: Date.now() }
  } catch (error) {
    // Without an error status the page loads again, and shows the stock as it is now.
    if (error instanceof ApiError && error.code === 'STOCK_CHANGED') return { error: error.message }
    return toActionError(error)
  }
}
