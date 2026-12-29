import { db } from '../data/db.ts'

/** Rejects when the database does not answer. */
export async function pingDatabase() {
  await db.query(db.raw.sql`SELECT 1 AS ok`.returnsRow({ ok: 'pg/int4@1' }).build())
}
