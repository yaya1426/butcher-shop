import express, { Router } from 'express'
import { z } from 'zod'
import { AppError } from '../errors.ts'
import * as catalog from '../services/products.service.ts'
import { id, idParams, MAX_INT } from './request-shapes.ts'

/** Mounted under /api/admin, which only lets admins through. */
export const adminCatalogRoutes = Router()

const labelBody = z.object({ name: z.string().max(60), sortOrder: z.int().min(0).max(9999) })
const price = z.int().min(-MAX_INT).max(MAX_INT)
const description = z.string().max(1000).nullable().optional()
const newProductBody = z.object({ categoryId: id, variantId: id, description, pricePerKgPiasters: price })
const productChangesBody = z
  .object({ description, pricePerKgPiasters: price.optional(), isActive: z.boolean().optional() })
  .refine((changes) => Object.values(changes).some((value) => value !== undefined))

adminCatalogRoutes.get('/categories', async (_req, res) => {
  res.json({ categories: await catalog.listCategories() })
})
adminCatalogRoutes.post('/categories', async (req, res) => {
  res.status(201).json({ category: await catalog.addCategory(labelBody.parse(req.body)) })
})
adminCatalogRoutes.put('/categories/:id', async (req, res) => {
  const { id: categoryId } = idParams.parse(req.params)
  res.json({ category: await catalog.changeCategory(categoryId, labelBody.parse(req.body)) })
})
adminCatalogRoutes.delete('/categories/:id', async (req, res) => {
  await catalog.removeCategory(idParams.parse(req.params).id)
  res.status(204).end()
})

adminCatalogRoutes.get('/variants', async (_req, res) => {
  res.json({ variants: await catalog.listVariants() })
})
adminCatalogRoutes.post('/variants', async (req, res) => {
  res.status(201).json({ variant: await catalog.addVariant(labelBody.parse(req.body)) })
})
adminCatalogRoutes.put('/variants/:id', async (req, res) => {
  const { id: variantId } = idParams.parse(req.params)
  res.json({ variant: await catalog.changeVariant(variantId, labelBody.parse(req.body)) })
})
adminCatalogRoutes.delete('/variants/:id', async (req, res) => {
  await catalog.removeVariant(idParams.parse(req.params).id)
  res.status(204).end()
})

adminCatalogRoutes.get('/products', async (_req, res) => {
  res.json({ products: await catalog.listAllProducts() })
})
adminCatalogRoutes.get('/products/:id', async (req, res) => {
  res.json({ product: await catalog.getAnyProduct(idParams.parse(req.params).id) })
})
adminCatalogRoutes.post('/products', async (req, res) => {
  res.status(201).json({ product: await catalog.addProduct(newProductBody.parse(req.body)) })
})
adminCatalogRoutes.patch('/products/:id', async (req, res) => {
  const { id: productId } = idParams.parse(req.params)
  res.json({ product: await catalog.changeProduct(productId, productChangesBody.parse(req.body)) })
})

/** The photo itself is the body, without a form around it. */
const photoBody = express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '10mb' })

adminCatalogRoutes.put('/products/:id/image', photoBody, async (req, res) => {
  const { id: productId } = idParams.parse(req.params)
  const photo: unknown = req.body
  if (!Buffer.isBuffer(photo)) {
    throw new AppError('INVALID_REQUEST', 'اختار صورة JPEG أو PNG أو WebP.')
  }
  res.json({ product: await catalog.changeProductImage(productId, photo) })
})
adminCatalogRoutes.delete('/products/:id/image', async (req, res) => {
  await catalog.removeProductImage(idParams.parse(req.params).id)
  res.status(204).end()
})
