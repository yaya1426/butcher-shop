import { toLatinDigits } from './numbers.ts'

const format = new Intl.NumberFormat('ar-EG-u-nu-latn', { maximumFractionDigits: 2 })
const formatWithPiasters = new Intl.NumberFormat('ar-EG-u-nu-latn', { minimumFractionDigits: 2 })

/** 45050 becomes "450.50 جنيه". */
export function formatMoney(piasters: number) {
  return `${(piasters % 100 ? formatWithPiasters : format).format(piasters / 100)} جنيه`
}

/** The form's text for an amount: 45050 becomes "450.50". */
export function toPoundsText(piasters: number) {
  return piasters % 100 ? (piasters / 100).toFixed(2) : String(piasters / 100)
}

/** Piasters from a price written in pounds, or null when it is not one. */
export function parsePounds(text: string) {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(toLatinDigits(text.trim()))
  if (!match) return null
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}
