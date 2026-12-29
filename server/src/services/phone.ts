import { AppError } from '../errors.ts'

function toLatinDigits(text: string) {
  return text.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
}

/** An Egyptian mobile number, always stored as 01xxxxxxxxx. */
export function parseMobile(text: string) {
  const digits = toLatinDigits(text)
    .replace(/[\s\p{Cf}()-]/gu, '')
    .replace(/^(\+|00)20/, '0')
    .replace(/^00/, '0')
  if (!/^01[0125]\d{8}$/.test(digits)) {
    throw new AppError('INVALID_REQUEST', 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015.')
  }
  return digits
}

/** The shop's own number: a mobile, a landline or a short hotline. */
export function parseShopPhone(text: string) {
  const digits = toLatinDigits(text).replace(/[\s\p{Cf}()-]/gu, '')
  if (!/^(\d{5}|0\d{8,10})$/.test(digits)) {
    throw new AppError('INVALID_REQUEST', 'رقم المحل لازم يكون موبايل أو أرضي بالكود أو خط ساخن من 5 أرقام.')
  }
  return digits
}
