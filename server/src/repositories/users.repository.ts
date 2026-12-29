import { db } from '../data/db.ts'
import type { Connection, Transaction } from './transaction.ts'

export type Role = 'customer' | 'admin'

export function findUserByEmail(email: string) {
  return db.orm.public.User.where({ email }).first()
}

/**
 * True if the password is still this one. It cannot be changed until the transaction ends:
 * the update writes what is already there, to lock the row.
 */
export async function lockUserWithPassword(id: number, passwordHash: string, tx: Transaction) {
  const user = tx.orm.public.User.where({ id, passwordHash })
  return (await user.updateAndCount({ passwordHash })) === 1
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
