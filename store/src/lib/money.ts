const format = new Intl.NumberFormat('ar-EG-u-nu-latn', { maximumFractionDigits: 2 })
const formatWithPiasters = new Intl.NumberFormat('ar-EG-u-nu-latn', { minimumFractionDigits: 2 })

/** 45050 becomes "450.50 جنيه". */
export function formatMoney(piasters: number) {
  return `${(piasters % 100 ? formatWithPiasters : format).format(piasters / 100)} جنيه`
}
