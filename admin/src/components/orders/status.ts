import type { NextStatus, OrderStatus } from '../../api/orders.ts'

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'جديد',
  preparing: 'بيتجهز',
  out_for_delivery: 'في الطريق',
  delivered: 'اتسلم',
  cancelled: 'ملغي',
}

/** Where an order goes next, and the button that takes it there. */
export const NEXT_STEP: Partial<Record<OrderStatus, { status: NextStatus; label: string }>> = {
  new: { status: 'preparing', label: 'ابدأ التجهيز' },
  preparing: { status: 'out_for_delivery', label: 'خرج للتوصيل' },
  out_for_delivery: { status: 'delivered', label: 'اتسلم واتدفع' },
}
