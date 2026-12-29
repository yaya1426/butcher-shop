import { Router } from 'express'
import { z } from 'zod'
import {
  clearSessionCookie,
  currentUser,
  getSessionToken,
  requireUser,
  setSessionCookie,
} from '../middleware/session.ts'
import { logIn, logOut } from '../services/auth.service.ts'

export const authRoutes = Router()

const loginBody = z.object({
  email: z.string().max(254),
  password: z.string().max(1000),
  app: z.enum(['store', 'admin']),
})

authRoutes.post('/login', async (req, res) => {
  const { user, token } = await logIn({ ...loginBody.parse(req.body), ip: req.ip ?? '' })
  setSessionCookie(res, token)
  res.json({ user })
})

authRoutes.post('/logout', async (req, res) => {
  const token = getSessionToken(req)
  if (token) await logOut(token)
  clearSessionCookie(res)
  res.status(204).end()
})

authRoutes.get('/me', requireUser, (_req, res) => {
  res.json({ user: currentUser(res) })
})
