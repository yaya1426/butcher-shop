import express from 'express'
import { handleErrors, notFound } from './middleware/errors.ts'
import { requireAdmin, requireUser } from './middleware/session.ts'
import { adminCatalogRoutes } from './routes/admin-catalog.routes.ts'
import { adminStockRoutes } from './routes/admin-stock.routes.ts'
import { authRoutes } from './routes/auth.routes.ts'
import { healthRoutes } from './routes/health.routes.ts'

export const app = express()

// Requests pass through Caddy and then nginx. Trusting exactly those two makes req.ip the
// visitor's address, and not one they wrote in a header.
app.set('trust proxy', 2)
app.disable('x-powered-by')

app.use('/api/health', healthRoutes)
// Before anything else reads the request: every path below it is for admins only.
app.use('/api/admin', requireUser, requireAdmin)

app.use(express.json({ reviver: refuseNullCharacters }))
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminCatalogRoutes)
app.use('/api/admin', adminStockRoutes)

app.use(notFound)
app.use(handleErrors)

/** PostgreSQL cannot store them. Express answers with a 400 when this throws. */
function refuseNullCharacters(_key: string, value: unknown) {
  if (typeof value === 'string' && value.includes('\0')) throw new SyntaxError('Null character')
  return value
}
