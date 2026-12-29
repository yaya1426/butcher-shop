import { parseCookie } from 'cookie'
import type { Request, RequestHandler, Response } from 'express'
import { AppError } from '../errors.ts'
import { type CurrentUser, findCurrentUser, SESSION_MS } from '../services/auth.service.ts'

const COOKIE = 'session'
const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
} as const

export function setSessionCookie(res: Response, token: string) {
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: SESSION_MS })
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(COOKIE, cookieOptions)
}

export function getSessionToken(req: Request) {
  return parseCookie(req.headers.cookie ?? '')[COOKIE]
}

/** Lets only logged in users through. The routes after it read them with currentUser(). */
export const requireUser: RequestHandler = async (req, res, next) => {
  const token = getSessionToken(req)
  const user = token ? await findCurrentUser(token) : null
  if (!user) throw new AppError('NOT_LOGGED_IN', 'سجل دخولك الأول.')
  res.locals.user = user
  next()
}

/** Goes after requireUser. */
export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (!currentUser(res).isAdmin) {
    throw new AppError('NOT_ALLOWED', 'الحساب ده مالوش صلاحية على الأدمن.')
  }
  next()
}

export function currentUser(res: Response): CurrentUser {
  const { user } = res.locals
  if (!user) throw new Error('This route is missing requireUser')
  return user
}

declare global {
  // Express looks for its own types in this namespace.
  // oxlint-disable-next-line typescript/no-namespace
  namespace Express {
    interface Locals {
      user?: CurrentUser
    }
  }
}
