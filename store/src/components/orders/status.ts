import type { OrderStatus } from '../../api/orders.ts'

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'وصلنا',
  preparing: 'بيتجهز',
  out_for_delivery: 'في الطريق',
  delivered: 'اتسلم',
  cancelled: 'ملغي',
}

export const STEPS: OrderStatus[] = ['new', 'preparing', 'out_for_delivery', 'delivered']
