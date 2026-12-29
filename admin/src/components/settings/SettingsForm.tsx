import type { ReactNode } from 'react'
import { Form } from 'react-router'
import type { Settings } from '../../api/settings.ts'
import { toPoundsText } from '../../lib/money.ts'
import { Button } from '../ui/Button.tsx'
import { Checkbox } from '../ui/Checkbox.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './SettingsForm.module.css'

/** The children are the result of saving. */
export function SettingsForm(props: { settings: Settings; isPending: boolean; children: ReactNode }) {
  const { settings, isPending, children } = props
  const { deliveryFeePiasters, contactPhone, ordersOpen } = settings
  return (
    <Form method="post" className={styles.form}>
      <Checkbox label="استقبال الأوردرات من الموقع" name="ordersOpen" defaultChecked={ordersOpen} />
      <TextField
        label="رسم التوصيل بالجنيه"
        name="fee"
        defaultValue={deliveryFeePiasters === null ? '' : toPoundsText(deliveryFeePiasters)}
        inputMode="decimal"
        autoComplete="off"
        maxLength={8}
        required
      />
      <TextField
        label="رقم المحل اللي بيظهر للعملاء"
        name="phone"
        type="tel"
        dir="ltr"
        defaultValue={contactPhone ?? ''}
        maxLength={30}
        required
      />
      {children}
      <div>
        <Button type="submit" isPending={isPending}>
          {isPending ? 'بيحفظ…' : 'حفظ'}
        </Button>
      </div>
    </Form>
  )
}
