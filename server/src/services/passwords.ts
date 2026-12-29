import { compare, hash, hashSync } from 'bcrypt'
import { AppError } from '../errors.ts'

const COST = 12
const MIN_CHARACTERS = 8
/** bcrypt ignores anything after this. */
const MAX_BYTES = 72

/** Compared with when there is no such user, so both cases take the same time. */
const NO_USER_HASH = hashSync('no such user', COST)

export async function hashPassword(password: string) {
  if (password.length < MIN_CHARACTERS) {
    throw new AppError('INVALID_REQUEST', `الباسورد لازم يكون ${MIN_CHARACTERS} حروف على الأقل.`)
  }
  if (Buffer.byteLength(password) > MAX_BYTES) {
    throw new AppError('INVALID_REQUEST', 'الباسورد طويل زيادة. اختار باسورد أقصر.')
  }
  return hash(password, COST)
}

export async function isPasswordCorrect(password: string, passwordHash: string | undefined) {
  const matches = await compare(password, passwordHash ?? NO_USER_HASH)
  return matches && passwordHash !== undefined && Buffer.byteLength(password) <= MAX_BYTES
}
