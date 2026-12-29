import { AppError } from '../errors.ts'

/** Customers order from 250 g, in steps of 250 g. */
export const ORDER_STEP_GRAMS = 250

export function checkOrderWeight(grams: number) {
  if (grams <= 0 || grams % ORDER_STEP_GRAMS !== 0) {
    throw new AppError('INVALID_REQUEST', 'الوزن لازم يكون 250 جرام أو مضاعفاتها.')
  }
}

/** What a customer can order of a stock. */
export function toOrderableGrams(stockGrams: number) {
  return stockGrams - (stockGrams % ORDER_STEP_GRAMS)
}

/** To the nearest piaster. */
export function priceOf(grams: number, pricePerKgPiasters: number) {
  return Math.round((grams * pricePerKgPiasters) / 1000)
}

/** 1250 becomes "1.25 كيلو". */
export function formatKilos(grams: number) {
  return `${grams / 1000} كيلو`
}
