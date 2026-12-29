import sharp from 'sharp'
import { AppError } from '../errors.ts'

const MAX_WIDTH = 1200
/** Refuses small files that unpack into a huge picture. */
const MAX_PIXELS = 100_000_000

/** A smaller WebP, the right way up, and without the location that phones write in a photo. */
export async function toStoredImage(photo: Buffer) {
  try {
    return await sharp(photo, { limitInputPixels: MAX_PIXELS })
      .rotate()
      .resize({ width: MAX_WIDTH, height: MAX_WIDTH, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer()
  } catch {
    throw new AppError('INVALID_REQUEST', 'الملف ده مش صورة. اختار صورة JPEG أو PNG أو WebP.')
  }
}
