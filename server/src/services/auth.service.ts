import { createHash, randomBytes } from 'node:crypto'
import { AppError } from '../errors.ts'
import {
  createSession,
  deleteExpiredSessions,
  deleteSession,
  deleteUserSessions,
  findSessionUser,
} from '../repositories/sessions.repository.ts'
import { runInTransaction, type Transaction } from '../repositories/transaction.ts'
import { findUserByEmail, lockUserWithPassword, saveAdmin } from '../repositories/users.repository.ts'
import { AttemptLimiter, visitorKey } from './attempt-limiter.ts'
import { isEmail, normalizeEmail } from './emails.ts'
import { hashPassword, isPasswordCorrect } from './passwords.ts'

export type App = 'store' | 'admin'
export type CurrentUser = {
  id: number
  name: string
  email: string
  phone: string | null
  isAdmin: boolean
}

export const SESSION_MS = 30 * 24 * 60 * 60 * 1000

const wrongPasswords = new AttemptLimiter(10, 15 * 60 * 1000)

export async function logIn(input: { email: string; password: string; app: App; ip: string }) {
  const email = normalizeEmail(input.email)

  // Counted before the slow password check, so parallel requests cannot get past the limit.
  const attemptKey = `${visitorKey(input.ip)} ${email}`
  if (!wrongPasswords.tryAttempt(attemptKey)) {
    throw new AppError('TOO_MANY_ATTEMPTS', 'محاولات كتير غلط. جرب تاني بعد ربع ساعة.')
  }

  const user = isEmail(email) ? await findUserByEmail(email) : null
  if (!(await isPasswordCorrect(input.password, user?.passwordHash)) || !user) throw wrongCredentials()
  wrongPasswords.reset(attemptKey)

  if (input.app === 'admin' && user.role !== 'admin') {
    throw new AppError('NOT_ALLOWED', 'الحساب ده مالوش صلاحية على الأدمن.')
  }

  const token = await runInTransaction(async (tx) => {
    // The password may have been changed while it was being checked.
    if (!(await lockUserWithPassword(user.id, user.passwordHash, tx))) throw wrongCredentials()
    return openSession(user.id, tx)
  })
  return { user: toCurrentUser(user), token }
}

export async function logOut(token: string) {
  await deleteSession(hashToken(token))
}

export async function findCurrentUser(token: string): Promise<CurrentUser | null> {
  const user = await findSessionUser(hashToken(token), new Date())
  return user && toCurrentUser(user)
}

/** Also how an admin who forgot the password gets in again. */
export async function createAdmin(input: { name: string; email: string; password: string }) {
  const name = input.name.trim()
  const email = normalizeEmail(input.email)
  if (!name) throw new AppError('INVALID_REQUEST', 'اكتب الاسم.')
  if (!isEmail(email)) throw new AppError('INVALID_REQUEST', 'الإيميل مش مكتوب صح.')
  const passwordHash = await hashPassword(input.password)

  await runInTransaction(async (tx) => {
    const admin = await saveAdmin({ name, email, passwordHash }, tx)
    await deleteUserSessions(admin.id, tx)
  })
}

function wrongCredentials() {
  return new AppError('INVALID_CREDENTIALS', 'الإيميل أو الباسورد غلط.')
}

async function openSession(userId: number, tx: Transaction) {
  const now = Date.now()
  await deleteExpiredSessions(new Date(now), tx)
  const token = randomBytes(32).toString('base64url')
  await createSession(
    { tokenHash: hashToken(token), userId, expiresAt: new Date(now + SESSION_MS) },
    tx,
  )
  return token
}

/** The token is random and long, so a fast hash is enough. */
function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function toCurrentUser(user: {
  id: number
  name: string
  email: string
  phone: string | null
  role: string
}): CurrentUser {
  const { id, name, email, phone, role } = user
  return { id, name, email, phone, isAdmin: role === 'admin' }
}
