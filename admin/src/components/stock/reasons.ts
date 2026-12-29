import type { StockReason } from '../../api/stock.ts'

export const REASON_LABELS: Record<StockReason, string> = {
  restock: 'وارد',
  waste: 'هالك',
  correction: 'تصحيح جرد',
  sale: 'بيع',
  weight_adjustment: 'فرق وزن',
  order_cancelled: 'إلغاء أوردر',
}
