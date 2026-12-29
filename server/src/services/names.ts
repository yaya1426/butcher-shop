import { AppError } from '../errors.ts'

/** Extra spaces, and the invisible marks in pasted text, would let the same name in twice. */
export function cleanName(input: string) {
  const name = input.normalize('NFC').replace(/\p{Cf}/gu, '').trim().replace(/\s+/g, ' ')
  if (!name) throw new AppError('INVALID_REQUEST', 'اكتب الاسم.')
  return name
}
