const format = new Intl.NumberFormat('ar-EG-u-nu-latn', { maximumFractionDigits: 3 })

/** Orders go from 250 g, in steps of 250 g. The server checks this too. */
export const STEP_GRAMS = 250

/** 250 becomes "250 جرام" and 1250 becomes "1.25 كيلو". */
export function formatWeight(grams: number) {
  return grams < 1000 ? `${format.format(grams)} جرام` : `${format.format(grams / 1000)} كيلو`
}

/** For showing only: the server works out the price of an order itself. */
export function priceOf(grams: number, pricePerKgPiasters: number) {
  return Math.round((grams * pricePerKgPiasters) / 1000)
}
