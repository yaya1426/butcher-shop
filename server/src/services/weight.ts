/** 1250 becomes "1.25 كيلو". */
export function formatKilos(grams: number) {
  return `${grams / 1000} كيلو`
}
