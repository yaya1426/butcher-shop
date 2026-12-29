import { ApiError } from './client.ts'

/**
 * What a form shows when the server refuses it. Other errors go on to the error page, which
 * sends an admin whose session ended to the login page.
 */
export function toActionError(error: unknown) {
  if (error instanceof ApiError && error.code !== 'NOT_LOGGED_IN') return { error: error.message }
  throw error
}
