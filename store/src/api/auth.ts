import { redirect } from 'react-router'
import { loginPath } from '../lib/return-to.ts'
import { ApiError, request } from './client.ts'

export type User = { id: number; name: string; email: string; phone: string | null }

export async function logIn(email: string, password: string) {
  await request('/auth/login', { method: 'POST', body: { email, password, app: 'store' } })
}

export async function register(body: { name: string; email: string; phone: string; password: string }) {
  await request('/auth/register', { method: 'POST', body })
}

export async function logOut() {
  await request('/auth/logout', { method: 'POST' })
}

/** Null when nobody is logged in, which is normal in the store. */
export async function fetchCurrentUser(signal: AbortSignal) {
  try {
    return (await request<{ user: User }>('/auth/me', { signal })).user
  } catch (error) {
    if (error instanceof ApiError && error.code === 'NOT_LOGGED_IN') return null
    throw error
  }
}

/** For pages that need an account. Visitors log in first, then come back. */
export async function fetchUserOrLogIn({ url, signal }: Request) {
  const user = await fetchCurrentUser(signal)
  if (!user) throw redirect(loginPath(url))
  return user
}
