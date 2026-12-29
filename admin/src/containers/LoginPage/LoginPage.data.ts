import { type ActionFunctionArgs, type LoaderFunctionArgs, redirect } from 'react-router'
import { fetchCurrentUser, fetchDemoAccount, logIn } from '../../api/auth.ts'
import { ApiError } from '../../api/client.ts'
import { readText } from '../../lib/form.ts'
import { readReturnTo } from '../../lib/return-to.ts'

export async function loginLoader({ request }: LoaderFunctionArgs) {
  // The form is still useful when this fails, and sending it shows what is wrong.
  const [user, demoAccount] = await Promise.all([
    fetchCurrentUser(request.signal).catch(() => null),
    fetchDemoAccount(request.signal),
  ])
  if (user?.isAdmin) throw redirect(readReturnTo(request.url))
  return { demoAccount }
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
