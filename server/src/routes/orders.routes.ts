import { Router } from 'express'
import { z } from 'zod'
import { currentUser } from '../middleware/session.ts'
import { cancelMyOrder, getMyOrder, listOrders, placeOrder } from '../services/orders.service.ts'
import { id, idParams, MAX_INT, textId } from './request-shapes.ts'

/** Mounted behind a login. Everyone works with their own orders only. */
export const ordersRoutes = Router()

const orderBody = z.object({
  requestId: z.uuid(),
  items: z.array(z.object({ productId: id, weightGrams: z.int().min(-MAX_INT).max(1_000_000) })).max(50),
  contactPhone: z.string().max(30),
  deliveryAreaId: id,
  deliveryAddress: z.string().max(500),
  notes: z.string().max(500).optional(),
})
const pageQuery = z.object({ before: textId.optional() })

ordersRoutes.post('/', async (req, res) => {
  const order = await placeOrder({ ...orderBody.parse(req.body), userId: currentUser(res).id })
  res.status(201).json({ order })
})
ordersRoutes.get('/', async (req, res) => {
  res.json(await listOrders({ userId: currentUser(res).id }, pageQuery.parse(req.query).before))
})
ordersRoutes.get('/:id', async (req, res) => {
  res.json({ order: await getMyOrder(currentUser(res).id, idParams.parse(req.params).id) })
})
ordersRoutes.post('/:id/cancel', async (req, res) => {
  res.json({ order: await cancelMyOrder(currentUser(res).id, idParams.parse(req.params).id) })
})
