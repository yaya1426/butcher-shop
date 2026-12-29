const UNIQUE_VIOLATION = '23505'
/** Deleting a row that others point to: by "ON DELETE RESTRICT", or by the default rule. */
const STILL_REFERENCED = new Set(['23001', '23503'])

/** The database refused a second row with the same unique values. */
export function isDuplicate(error: unknown) {
  return sqlState(error) === UNIQUE_VIOLATION
}

/** The database refused to delete a row that is in use. */
export function isStillReferenced(error: unknown) {
  return STILL_REFERENCED.has(sqlState(error) ?? '')
}

function sqlState(error: unknown) {
  return error instanceof Error && 'sqlState' in error && typeof error.sqlState === 'string'
    ? error.sqlState
    : undefined
}
