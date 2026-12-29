import { STEP_GRAMS } from './weight.ts'

/** Only what was chosen. Names and prices always come from the server. */
export type CartLine = { productId: number; weightGrams: number }

const KEY = 'cart'
const EMPTY: CartLine[] = []
const listeners = new Set<() => void>()

let lastText: string | null = null
let lastLines = EMPTY

/** The same array until the cart changes, as useSyncExternalStore needs. */
export function readCart() {
  const text = localStorage.getItem(KEY)
  if (text !== lastText) {
    lastText = text
    lastLines = parse(text)
  }
  return lastLines
}

/** A weight of zero removes the product. */
export function setCartWeight(productId: number, weightGrams: number) {
  const others = readCart().filter((line) => line.productId !== productId)
  const isNew = others.length === readCart().length
  if (weightGrams <= 0) save(others)
  else if (isNew) save([...others, { productId, weightGrams }])
  else save(readCart().map((line) => (line.productId === productId ? { productId, weightGrams } : line)))
}

export function clearCart() {
  save(EMPTY)
}

/** Also hears about changes made in other tabs. */
export function subscribeToCart(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function save(lines: CartLine[]) {
  localStorage.setItem(KEY, JSON.stringify(lines))
  for (const listener of listeners) listener()
}

function parse(text: string | null) {
  try {
    const value: unknown = JSON.parse(text ?? '[]')
    return Array.isArray(value) ? value.filter(isCartLine) : EMPTY
  } catch {
    return EMPTY
  }
}

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  if (!('productId' in value) || !('weightGrams' in value)) return false
  const { productId, weightGrams } = value
  return (
    Number.isInteger(productId) &&
    typeof weightGrams === 'number' &&
    weightGrams > 0 &&
    weightGrams % STEP_GRAMS === 0
  )
}
