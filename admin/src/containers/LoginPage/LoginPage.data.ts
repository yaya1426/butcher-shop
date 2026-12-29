import { type ActionFunctionArgs, type LoaderFunctionArgs, redirect } from 'react-router'
import { fetchCurrentUser, logIn } from '../../api/auth.ts'
import { ApiError } from '../../api/client.ts'
import { readText } from '../../lib/form.ts'
import { readReturnTo } from '../../lib/return-to.ts'

export async function loginLoader({ request }: LoaderFunctionArgs) {
  // The form is still useful when this fails, and sending it shows what is wrong.
  const user = await fetchCurrentUser(request.signal).catch(() => null)
  return user?.isAdmin ? redirect(readReturnTo(request.url)) : null
}

export async function loginAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await logIn(readText(form, 'email'), readText(form, 'password'))
  } catch (error) {
    if (error instanceof ApiError) return { error: error.message }
    throw error
  }
  return redirect(readReturnTo(request.url))
}
