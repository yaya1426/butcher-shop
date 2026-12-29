import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'
import { AppError, ERROR_STATUS } from '../errors.ts'

export const notFound: RequestHandler = () => {
  throw new AppError('NOT_FOUND', 'العنوان ده مش موجود.')
}

export const handleErrors: ErrorRequestHandler = (error: unknown, req, res, next) => {
  // Too late for an error answer: Express closes the connection.
  if (res.headersSent) {
    next(error)
    return
  }
  const known = toAppError(error)
  if (!known) console.error(`${req.method} ${req.path} failed:`, error)
  const { code, message } = known ?? new AppError('UNEXPECTED', 'حصلت مشكلة عندنا. جرب تاني بعد شوية.')
  res.status(ERROR_STATUS[code]).json({ error: { code, message } })
}

function toAppError(error: unknown) {
  if (error instanceof AppError) return error
  if (error instanceof ZodError || isUnreadableRequest(error)) {
    return new AppError('INVALID_REQUEST', 'البيانات المبعوتة مش مظبوطة.')
  }
  return null
}

/** Express's own errors for a body or URL it cannot read. */
function isUnreadableRequest(error: unknown) {
  return (
    error instanceof Error &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 500
  )
}
