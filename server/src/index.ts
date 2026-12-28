import express from 'express'
import { pool } from './db.ts'

const app = express()
const port = Number(process.env.PORT ?? 3000)

app.use(express.json())

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', database: 'ok' })
  } catch (error) {
    console.error('Health check failed:', error)
    res.status(503).json({ status: 'error', database: 'unreachable' })
  }
})

app.listen(port, (error) => {
  if (error) throw error
  console.log(`Server listening on http://localhost:${port}`)
})
