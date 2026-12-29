import { Router } from 'express'
import { z } from 'zod'
import { addArea, changeSettings, getStoreInfo, removeArea } from '../services/settings.service.ts'
import { idParams } from './request-shapes.ts'

/** Mounted under /api/admin, which only lets admins through. */
export const adminSettingsRoutes = Router()

const settingsBody = z.object({
  deliveryFeePiasters: z.int().min(-1_000_000).max(1_000_000),
  contactPhone: z.string().max(30),
  ordersOpen: z.boolean(),
})
const areaBody = z.object({ name: z.string().max(60) })

adminSettingsRoutes.get('/settings', async (_req, res) => {
  res.json(await getStoreInfo())
})
adminSettingsRoutes.put('/settings', async (req, res) => {
  res.json(await changeSettings(settingsBody.parse(req.body)))
})
adminSettingsRoutes.post('/delivery-areas', async (req, res) => {
  res.status(201).json({ area: await addArea(areaBody.parse(req.body).name) })
})
adminSettingsRoutes.delete('/delivery-areas/:id', async (req, res) => {
  await removeArea(idParams.parse(req.params).id)
  res.status(204).end()
})
