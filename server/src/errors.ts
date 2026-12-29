/** Every code the API can answer with, and its HTTP status. The apps rely on the codes. */
export const ERROR_STATUS = {
  INVALID_REQUEST: 400,
  INVALID_CREDENTIALS: 401,
  NOT_LOGGED_IN: 401,
  NOT_ALLOWED: 403,
  NOT_FOUND: 404,
  ALREADY_EXISTS: 409,
  IN_USE: 409,
  NOT_ENOUGH_STOCK: 409,
  STOCK_CHANGED: 409,
  OUT_OF_STOCK: 409,
  ORDERS_CLOSED: 409,
  ORDER_CHANGED: 409,
  NOT_WEIGHED: 409,
  TOO_MANY_ATTEMPTS: 429,
  UNEXPECTED: 500,
} as const

export type ErrorCode = keyof typeof ERROR_STATUS

/** A request that breaks a rule. The message is shown to the user as it is. */
export class AppError extends Error {
  readonly code: ErrorCode

  constructor(code: ErrorCode, message: string) {
    super(message)
    this.name = 'AppError'
    this.code = code
  }
}
