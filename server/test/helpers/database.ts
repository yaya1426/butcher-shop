import { db } from '../../src/data/db.ts'

/** The test files share one database, so each starts by emptying it. */
export async function emptyDatabase() {
  // Every other table with data points to one of these.
  await db.execute(db.raw.sql`TRUNCATE users, categories, variants, store_settings, delivery_areas CASCADE`.affectedCount().build())
}
