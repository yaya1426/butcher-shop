import { Router } from 'express'
import { z } from 'zod'
import { currentUser } from '../middleware/session.ts'
import * as orders from '../services/orders.service.ts'
import { idParams, textId } from './request-shapes.ts'

/** Mounted under /api/admin, which only lets admins through. */
export const adminOrdersRoutes = Router()

const listQuery = z.object({
  status: z.enum(['new', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']).optional(),
  before: textId.optional(),
})
const statusBody = z.object({ status: z.enum(['preparing', 'out_for_delivery', 'delivered']) })
const itemParams = z.object({ id: textId, itemId: textId })
/** A ton at most: more is a typing mistake. */
const weightBody = z.object({ weightGrams: z.int().min(-1_000_000).max(1_000_000) })

adminOrdersRoutes.get('/orders', async (req, res) => {
  const { status, before } = listQuery.parse(req.query)
  res.json(await orders.listOrders(status ? { status } : {}, before))
})
adminOrdersRoutes.get('/orders/:id', async (req, res) => {
  res.json({ order: await orders.getOrder(idParams.parse(req.params).id) })
})
adminOrdersRoutes.put('/orders/:id/status', async (req, res) => {
  const { id } = idParams.parse(req.params)
  res.json({ order: await orders.moveOrder(id, statusBody.parse(req.body).status) })
})
adminOrdersRoutes.post('/orders/:id/cancel', async (req, res) => {
  const { id } = idParams.parse(req.params)
  res.json({ order: await orders.cancelAnyOrder(currentUser(res).id, id) })
})
adminOrdersRoutes.put('/orders/:id/items/:itemId/weight', async (req, res) => {
  const { id: orderId, itemId } = itemParams.parse(req.params)
  const { weightGrams } = weightBody.parse(req.body)
  const adminId = currentUser(res).id
  res.json({ order: await orders.recordActualWeight({ adminId, orderId, itemId, weightGrams }) })
})
