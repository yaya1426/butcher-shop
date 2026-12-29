import { db } from '../data/db.ts'
import type { Connection } from './transaction.ts'

export async function createSession(
  session: { tokenHash: string; userId: number; expiresAt: Date },
  on: Connection = db,
) {
  await on.orm.public.Session.create(session)
}

/** The user as the database knows them now, so a changed role counts immediately. */
export async function findSessionUser(tokenHash: string, now: Date) {
  const session = await db.orm.public.Session.where({ tokenHash })
    .where((s) => s.expiresAt.gt(now))
    .select('userId')
    .include('user', (user) => user.select('id', 'name', 'email', 'phone', 'role'))
    .first()
  return session?.user ?? null
}

export async function deleteSession(tokenHash: string) {
  await db.orm.public.Session.where({ tokenHash }).deleteAndCount()
}

export async function deleteUserSessions(userId: number, on: Connection = db) {
  await on.orm.public.Session.where({ userId }).deleteAndCount()
}

export async function deleteExpiredSessions(now: Date, on: Connection = db) {
  await on.orm.public.Session.where((s) => s.expiresAt.lte(now)).deleteAndCount()
}
