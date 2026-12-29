import { data } from 'react-router'
import { ApiError } from './client.ts'

/**
 * What a form shows when it was not saved. The status keeps React Router from loading the
 * page again: nothing changed, and without a connection that would replace the form.
 */
export function formError(message: string) {
  return data({ error: message }, { status: 400 })
}

/**
 * The same for an error of the server. Other errors go on to the error page, which sends an
 * admin whose session ended to the login page.
 */
export function toActionError(error: unknown) {
  if (error instanceof ApiError && error.code !== 'NOT_LOGGED_IN') return formError(error.message)
  throw error
}
