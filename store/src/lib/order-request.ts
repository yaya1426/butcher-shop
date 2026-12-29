const KEY = 'order-request'

/**
 * One id for each order, kept until the server answers for certain. After a lost answer the
 * next try uses it again, also after a refresh, so the server can tell that it is the same order.
 */
export function readOrderRequest() {
  const id = localStorage.getItem(KEY) ?? crypto.randomUUID()
  localStorage.setItem(KEY, id)
  return id
}

export function endOrderRequest() {
  localStorage.removeItem(KEY)
}
