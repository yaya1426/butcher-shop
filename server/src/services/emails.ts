/** The longest address that mail servers accept. */
const MAX_LENGTH = 254

/** Emails are stored and looked up in this form only. */
export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

/** \p{C} covers invisible characters, which come along when an email is pasted. */
export function isEmail(email: string) {
  return email.length <= MAX_LENGTH && /^[^\s@\p{C}]+@[^\s@\p{C}]+\.[^\s@\p{C}]+$/u.test(email)
}
