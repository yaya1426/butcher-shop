import { type ActionFunctionArgs, type LoaderFunctionArgs, redirect } from 'react-router'
import { toActionError } from '../../api/action-error.ts'
import { fetchCurrentUser, logIn, register } from '../../api/auth.ts'
import { fetchDemoAccount } from '../../api/store-info.ts'
import { readText } from '../../lib/form.ts'
import { readReturnTo } from '../../lib/return-to.ts'

/** Whoever is logged in already has nothing to do here. */
export async function loginLoader({ request }: LoaderFunctionArgs) {
  const [user, demoAccount] = await Promise.all([
    fetchCurrentUser(request.signal).catch(() => null),
    fetchDemoAccount(request.signal),
  ])
  if (user) throw redirect(readReturnTo(request.url))
  return { demoAccount }
}

export async function loginAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await logIn(readText(form, 'email'), readText(form, 'password'))
  } catch (error) {
    return toActionError(error)
  }
  return redirect(readReturnTo(request.url))
}

export async function registerAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await register({
      name: readText(form, 'name'),
      email: readText(form, 'email'),
      phone: readText(form, 'phone'),
      password: readText(form, 'password'),
    })
  } catch (error) {
    return toActionError(error)
  }
  return redirect(readReturnTo(request.url))
}
