/** Above this many keys, the expired ones are dropped so the memory use stays small. */
const CLEAN_ABOVE = 10_000

/**
 * Allows a number of attempts per key within a time window. Kept in memory: there is one
 * server, and starting over after a deploy is fine.
 */
export class AttemptLimiter {
  readonly #limit: number
  readonly #windowMs: number
  readonly #attempts = new Map<string, number[]>()

  constructor(limit: number, windowMs: number) {
    this.#limit = limit
    this.#windowMs = windowMs
  }

  /** Counts an attempt. False when the key has none left; that attempt is not counted. */
  tryAttempt(key: string, now = Date.now()) {
    if (this.#attempts.size > CLEAN_ABOVE) this.#removeExpired(now)
    const recent = this.#recent(key, now)
    if (recent.length >= this.#limit) return false
    this.#attempts.set(key, [...recent, now])
    return true
  }

  reset(key: string) {
    this.#attempts.delete(key)
  }

  #recent(key: string, now: number) {
    return (this.#attempts.get(key) ?? []).filter((time) => time > now - this.#windowMs)
  }

  #removeExpired(now: number) {
    for (const key of this.#attempts.keys()) {
      if (this.#recent(key, now).length === 0) this.#attempts.delete(key)
    }
  }
}

/**
 * One key per visitor. An IPv6 visitor has a whole /64 network to pick addresses from, so
 * only that part counts.
 */
export function visitorKey(ip: string) {
  if (!ip.includes(':') || ip.includes('.')) return ip
  const [start = '', end] = ip.split('::')
  const groups = start.split(':').filter(Boolean)
  if (end !== undefined) {
    const last = end.split(':').filter(Boolean)
    groups.push(...Array<string>(Math.max(0, 8 - groups.length - last.length)).fill('0'), ...last)
  }
  return `${groups.slice(0, 4).join(':')}::/64`
}
