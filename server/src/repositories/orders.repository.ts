import { db } from '../data/db.ts'
import type { Connection, Transaction } from './transaction.ts'

export type OrderStatus = 'new' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled'

type Page = { limit: number; before?: number | undefined }

export async function createOrder(
  order: {
    userId: number
    requestId: string
    contactPhone: string
    deliveryAreaName: string
    deliveryAddress: string
    notes: string | null
    deliveryFeePiasters: number
    totalPiasters: number
  },
  tx: Transaction,
) {
  return (await tx.orm.public.Order.create(order)).id
}

export async function addItems(
  items: {
    orderId: number
    productId: number
    categoryName: string
    variantName: string
    pricePerKgPiasters: number
    orderedWeightGrams: number
    lineTotalPiasters: number
  }[],
  tx: Transaction,
) {
  await tx.orm.public.OrderItem.createAll(items)
}

export function findOrder(only: { id: number } | { requestId: string }, on: Connection = db) {
  return on.orm.public.Order.where(only)
    .include('items', (items) => items.orderBy((item) => item.productId.asc()))
    .include('user', (user) => user.select('name'))
    .first()
}

/** The newest first, starting after the order "before". */
export function listOrders(only: { userId?: number; status?: OrderStatus }, { limit, before }: Page) {
  const orders = db.orm.public.Order.where(only)
  return (before === undefined ? orders : orders.where((order) => order.id.lt(before)))
    .include('items', (items) => items.orderBy((item) => item.productId.asc()))
    .include('user', (user) => user.select('name'))
    .orderBy((order) => order.id.desc())
    .limit(limit)
    .all()
}

/**
 * False if the order is in none of the "from" statuses, or is not this user's. Everyone else
 * who changes the order waits until the transaction ends, also when the status stays the same.
 */
export async function changeStatus(
  only: { id: number; userId?: number },
  from: OrderStatus[],
  to: OrderStatus,
  tx: Transaction,
) {
  const order = tx.orm.public.Order.where(only).where((o) => o.status.in(from))
  return (await order.updateAndCount({ status: to })) === 1
}

export async function saveActualWeight(
  itemId: number,
  item: { actualWeightGrams: number; lineTotalPiasters: number },
  tx: Transaction,
) {
  await tx.orm.public.OrderItem.where({ id: itemId }).updateAndCount(item)
}

export async function saveTotal(id: number, totalPiasters: number, tx: Transaction) {
  await tx.orm.public.Order.where({ id }).updateAndCount({ totalPiasters })
}
