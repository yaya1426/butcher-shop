import { type ReactNode, useState } from 'react'
import { Form } from 'react-router'
import type { StockChange } from '../../api/stock.ts'
import { Button } from '../ui/Button.tsx'
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx'
import { TextField } from '../ui/TextField.tsx'
import { REASON_LABELS } from './reasons.ts'
import styles from './StockForm.module.css'

type Reason = StockChange['reason']
const REASONS: Reason[] = ['restock', 'waste', 'correction']

type Props = {
  /** The stock on the screen. A correction is refused if it is not the real one any more. */
  stockGrams: number
  isPending: boolean
  /** How the last one went, and any hidden fields. */
  children: ReactNode
}

export function StockForm({ stockGrams, isPending, children }: Props) {
  const [reason, setReason] = useState<Reason>('restock')
  return (
    <Form method="post" className={styles.form}>
      <ChoiceGroup
        label="نوع الحركة"
        name="reason"
        options={REASONS.map((value) => ({ value, label: REASON_LABELS[value] }))}
        value={reason}
        onChange={setReason}
      />
      <TextField
        label={reason === 'correction' ? 'الرصيد اللي عديته، بالكيلو' : 'الوزن بالكيلو'}
        name="kilos"
        inputMode="decimal"
        maxLength={9}
        autoComplete="off"
        required
      />
      <input type="hidden" name="shownGrams" value={stockGrams} />
      {children}
      <Button type="submit" isPending={isPending}>
        {isPending ? 'بيسجل…' : 'سجل'}
      </Button>
    </Form>
  )
}
