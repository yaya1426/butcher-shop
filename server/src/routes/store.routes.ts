import { Router } from 'express'
import * as catalog from '../services/products.service.ts'
import { getDemoAccounts } from '../services/demo.service.ts'
import { getStoreInfo } from '../services/settings.service.ts'
import { idParams } from './request-shapes.ts'

/** Open to everyone, without an account. */
export const storeRoutes = Router()

storeRoutes.get('/categories', async (_req, res) => {
  res.json({ categories: await catalog.listCategories() })
})
storeRoutes.get('/variants', async (_req, res) => {
  res.json({ variants: await catalog.listVariants() })
})
storeRoutes.get('/products', async (_req, res) => {
  res.json({ products: await catalog.listStoreProducts() })
})
storeRoutes.get('/products/:id', async (req, res) => {
  res.json({ product: await catalog.getStoreProduct(idParams.parse(req.params).id) })
})
storeRoutes.get('/store-info', async (_req, res) => {
  res.json(await getStoreInfo())
})
storeRoutes.get('/demo-accounts', (_req, res) => {
  res.json({ accounts: getDemoAccounts() })
})
