import { parseArgs } from 'node:util'
import { db } from '../data/db.ts'
import { AppError } from '../errors.ts'
import { createAdmin } from '../services/auth.service.ts'
import { readSecret } from './read-secret.ts'

// Creates an admin. For an existing email it sets the new password, makes the account an
// admin and logs it out everywhere.
//   node src/scripts/create-admin.ts --name "..." --email "..."

const { values } = parseArgs({ options: { name: { type: 'string' }, email: { type: 'string' } } })

try {
  if (!values.name || !values.email) {
    throw new AppError('INVALID_REQUEST', 'اكتب --name و--email.')
  }
  const password = await readSecret('الباسورد: ')
  if ((await readSecret('الباسورد تاني: ')) !== password) {
    throw new AppError('INVALID_REQUEST', 'الباسوردين مش زي بعض.')
  }
  await createAdmin({ name: values.name, email: values.email, password })
  console.log('تمام، تقدر تدخل الأدمن بالحساب ده.')
} catch (error) {
  if (!(error instanceof AppError)) throw error
  console.error(error.message)
  process.exitCode = 1
} finally {
  await db.close()
}
