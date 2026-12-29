import { pingDatabase } from '../repositories/health.repository.ts'

export async function isDatabaseReachable() {
  try {
    await pingDatabase()
    return true
  } catch (error) {
    console.error('Health check failed:', error)
    return false
  }
}
