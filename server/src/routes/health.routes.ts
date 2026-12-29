import { Router } from 'express'
import { isDatabaseReachable } from '../services/health.service.ts'

export const healthRoutes = Router()

healthRoutes.get('/', async (_req, res) => {
  if (await isDatabaseReachable()) {
    res.json({ status: 'ok', database: 'ok' })
  } else {
    res.status(503).json({ status: 'error', database: 'unreachable' })
  }
})
