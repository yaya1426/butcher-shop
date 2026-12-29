import { ApiError, request } from './client.ts'

export type User = { id: number; name: string; email: string; isAdmin: boolean }

export async function logIn(email: string, password: string) {
  await request('/auth/login', { method: 'POST', body: { email, password, app: 'admin' } })
}

export async function logOut() {
  await request('/auth/logout', { method: 'POST' })
}

/** Null when nobody is logged in. */
export async function fetchCurrentUser(signal?: AbortSignal) {
  try {
    return (await request<{ user: User }>('/auth/me', signal ? { signal } : {})).user
  } catch (error) {
    if (error instanceof ApiError && error.code === 'NOT_LOGGED_IN') return null
    throw error
  }
}
