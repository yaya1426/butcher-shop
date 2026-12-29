import { type LoaderFunctionArgs, redirect } from 'react-router'
import { fetchCurrentUser, logOut } from '../../api/auth.ts'
import { loginPath } from '../../lib/return-to.ts'

export async function adminLayoutLoader({ request }: LoaderFunctionArgs) {
  const user = await fetchCurrentUser(request.signal)
  if (!user?.isAdmin) throw redirect(loginPath(request.url))
  return { user }
}

export async function logoutAction() {
  await logOut()
  return redirect('/login')
}
