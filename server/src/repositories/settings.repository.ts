import { db } from '../data/db.ts'

export type StoreSettings = {
  deliveryFeePiasters: number | null
  contactPhone: string | null
  ordersOpen: boolean
}

const { StoreSettings: Settings, DeliveryArea } = db.orm.public

export async function readSettings(): Promise<StoreSettings> {
  return (
    (await Settings.where({ id: 1 })
      .select('deliveryFeePiasters', 'contactPhone', 'ordersOpen')
      .first()) ?? { deliveryFeePiasters: null, contactPhone: null, ordersOpen: false }
  )
}

export async function saveSettings(settings: StoreSettings) {
  await Settings.upsert({ create: { id: 1, ...settings }, update: settings, conflictOn: ['id'] })
}

export const listAreas = () => DeliveryArea.orderBy((area) => area.name.asc()).all()
export const findArea = (id: number) => DeliveryArea.where({ id }).first()
export const createArea = (name: string) => DeliveryArea.create({ name })
export const deleteArea = (id: number) => DeliveryArea.where({ id }).deleteAndCount()
