import { z } from 'zod'

/** The largest number an integer column holds. */
export const MAX_INT = 2_147_483_647

export const id = z.int().positive().max(MAX_INT)
export const idParams = z.object({ id: z.coerce.number().pipe(id) })
