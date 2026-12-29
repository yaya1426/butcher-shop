import { db } from '../data/db.ts'
import type { Connection } from './transaction.ts'

export type Role = 'customer' | 'admin'

export function findUserByEmail(email: string) {
  return db.orm.public.User.where({ email }).first()
}

/** Creates the admin, or turns the account with this email into one. */
export function saveAdmin(
  admin: { name: string; email: string; passwordHash: string },
  on: Connection = db,
) {
  const { name, email, passwordHash } = admin
  return on.orm.public.User.upsert({
    create: { name, email, passwordHash, role: 'admin' },
    update: { name, passwordHash, role: 'admin' },
    conflictOn: ['email'],
  })
}
