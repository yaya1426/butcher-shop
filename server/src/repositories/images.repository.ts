import { randomUUID } from 'node:crypto'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

/** A Docker volume, so the photos stay when a new version is deployed. */
export const imagesFolder = () => resolve(process.env.IMAGES_DIR ?? 'images')

/** Returns a new name every time, so browsers can keep a photo forever. */
export async function saveImage(webp: Buffer) {
  const file = `${randomUUID()}.webp`
  await mkdir(imagesFolder(), { recursive: true })
  await writeFile(join(imagesFolder(), file), webp)
  return file
}

export async function deleteImage(file: string) {
  await rm(join(imagesFolder(), file), { force: true })
}
