import { Router } from 'express'
import { z } from 'zod'
import { currentUser } from '../middleware/session.ts'
import { changeStock, listStockMovements } from '../services/stock.service.ts'
import { id } from './request-shapes.ts'

/** Mounted under /api/admin, which only lets admins through. */
export const adminStockRoutes = Router()

/** A ton at a time: more than that is a typing mistake. */
const grams = z.int().min(-1_000_000).max(1_000_000)
const countedGrams = z.int().min(0).max(100_000_000)
const movementBody = z.discriminatedUnion('reason', [
  z.object({ productId: id, reason: z.enum(['restock', 'waste']), grams }),
  z.object({ productId: id, reason: z.literal('correction'), countedGrams, shownGrams: countedGrams }),
])
const queryId = z.coerce.number().pipe(id)
const movementsQuery = z.object({ productId: queryId, before: queryId.optional() })

adminStockRoutes.post('/stock-movements', async (req, res) => {
  const change = movementBody.parse(req.body)
  res.status(201).json(await changeStock({ ...change, userId: currentUser(res).id }))
})

adminStockRoutes.get('/stock-movements', async (req, res) => {
  const { productId, before } = movementsQuery.parse(req.query)
  res.json(await listStockMovements(productId, before))
})
