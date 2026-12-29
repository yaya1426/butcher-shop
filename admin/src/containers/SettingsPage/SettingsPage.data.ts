import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router'
import { formError, toActionError } from '../../api/action-error.ts'
import { addArea, fetchSettings, removeArea, saveSettings } from '../../api/settings.ts'
import { readText } from '../../lib/form.ts'
import { parsePounds } from '../../lib/money.ts'

export async function settingsLoader({ request }: LoaderFunctionArgs) {
  return { settings: await fetchSettings(request.signal) }
}

export async function settingsAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  const deliveryFeePiasters = parsePounds(readText(form, 'fee'))
  if (deliveryFeePiasters === null) return formError('اكتب رسم التوصيل بالأرقام. مثلًا 50، أو 0 لو مجاني.')
  try {
    await saveSettings({
      deliveryFeePiasters,
      contactPhone: readText(form, 'phone'),
      ordersOpen: form.has('ordersOpen'),
    })
    return { message: 'الإعدادات اتحفظت.' }
  } catch (error) {
    return toActionError(error)
  }
}

export async function areasAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    if (request.method === 'DELETE') await removeArea(readText(form, 'id'))
    else await addArea(readText(form, 'name'))
    return { savedAt: Date.now() }
  } catch (error) {
    return toActionError(error)
  }
}
