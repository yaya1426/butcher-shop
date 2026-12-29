import { toLatinDigits } from './numbers.ts'

const format = new Intl.NumberFormat('ar-EG-u-nu-latn', { maximumFractionDigits: 3 })
const formatWithSign = new Intl.NumberFormat('ar-EG-u-nu-latn', {
  maximumFractionDigits: 3,
  signDisplay: 'exceptZero',
})

/** 1250 becomes "1.25 كيلو". */
export function formatWeight(grams: number) {
  return `${format.format(grams / 1000)} كيلو`
}

/** With a plus or a minus, for a difference. */
export function formatWeightChange(grams: number) {
  return `${formatWithSign.format(grams / 1000)} كيلو`
}

/** Grams from a weight written in kilos, or null when it is not one. */
export function parseKilos(text: string) {
  const match = /^(\d{1,5})(?:\.(\d{1,3}))?$/.exec(toLatinDigits(text.trim()))
  if (!match) return null
  return Number(match[1]) * 1000 + Number((match[2] ?? '').padEnd(3, '0'))
}
