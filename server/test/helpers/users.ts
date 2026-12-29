import { hashSync } from 'bcrypt'
import { db } from '../../src/data/db.ts'

export const PASSWORD = 'correct horse'
// A low cost keeps the tests fast. bcrypt reads the cost from the hash.
const passwordHash = hashSync(PASSWORD, 4)

export function addUser(email: string, role: 'customer' | 'admin') {
  return db.orm.public.User.create({ name: `test ${role}`, email, role, passwordHash })
}

export async function deleteUsers() {
  await db.orm.public.User.where((user) => user.id.gt(0)).deleteAndCount()
}
