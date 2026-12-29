import { createHash, randomBytes } from 'node:crypto'
import { db } from '../../src/data/db.ts'

/** A session cookie for a user, without going through the slow password check. */
export async function sessionFor(user: { id: number }) {
  const token = randomBytes(16).toString('hex')
  await db.orm.public.Session.create({
    tokenHash: createHash('sha256').update(token).digest('hex'),
    userId: user.id,
    expiresAt: new Date(Date.now() + 60_000),
  })
  return token
}
