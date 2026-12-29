import express from 'express'
import { healthRoutes } from './routes/health.routes.ts'

export const app = express()

app.use(express.json())
app.use('/api/health', healthRoutes)
