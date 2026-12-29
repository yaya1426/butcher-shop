import { db } from '../data/db.ts'

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

/** What a repository function runs on: the database itself, or a transaction in progress. */
export type Connection = typeof db | Transaction

/** Everything done with the transaction is kept only if the callback succeeds. */
export function runInTransaction<T>(work: (tx: Transaction) => Promise<T>): Promise<T> {
  return db.transaction(work)
}
