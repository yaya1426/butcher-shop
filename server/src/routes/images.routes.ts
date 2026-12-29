import express, { Router } from 'express'
import { productImagesFolder } from '../services/products.service.ts'

/** The photos. A name is never used twice, so browsers do not have to ask again. */
export const imagesRoutes = Router()

imagesRoutes.use(
  express.static(productImagesFolder(), { index: false, redirect: false, immutable: true, maxAge: '1y' }),
)
