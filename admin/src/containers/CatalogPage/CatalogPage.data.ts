import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { formError, toActionError } from '../../api/action-error.ts'
import {
  createLabel,
  deleteLabel,
  fetchCategories,
  fetchVariants,
  type LabelKind,
  updateLabel,
} from '../../api/catalog.ts'
import { readText } from '../../lib/form.ts'
import { toLatinDigits } from '../../lib/numbers.ts'

export async function catalogLoader({ request }: LoaderFunctionArgs) {
  const [categories, variants] = await Promise.all([
    fetchCategories(request.signal),
    fetchVariants(request.signal),
  ])
  return { categories, variants }
}

/** Every dialog has a number of its own. Its form sends it, and it comes back once saved. */
export async function catalogAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const kind: LabelKind = readText(form, 'kind') === 'variants' ? 'variants' : 'categories'
  const id = Number(readText(form, 'id'))
  try {
    if (readText(form, 'intent') === 'delete') {
      await deleteLabel(kind, id)
    } else {
      const sortOrder = toLatinDigits(readText(form, 'sortOrder').trim())
      if (!/^\d{1,4}$/.test(sortOrder)) return formError('الترتيب لازم يكون رقم صحيح من 0 لـ 9999.')
      const label = { name: readText(form, 'name'), sortOrder: Number(sortOrder) }
      await (id ? updateLabel(kind, id, label) : createLabel(kind, label))
    }
  } catch (error) {
    return toActionError(error)
  }
  return { savedDialog: Number(readText(form, 'dialog')) }
}
