import type { ReactNode } from 'react'
import { Form } from 'react-router'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import { Select } from '../ui/Select.tsx'
import { TextArea } from '../ui/TextArea.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './CheckoutForm.module.css'

type Props = {
  areas: { id: number; name: string }[]
  phone: string
  error?: string | undefined
  isPending: boolean
  /** The totals, and the fields that the customer does not fill in. */
  children: ReactNode
}

export function CheckoutForm({ areas, phone, error, isPending, children }: Props) {
  return (
    <Form method="post" className={styles.form}>
      <div className={styles.fields}>
        <Select label="المنطقة" name="deliveryAreaId" options={areas} required />
        <TextArea
          label="العنوان بالتفصيل"
          name="deliveryAddress"
          autoComplete="street-address"
          placeholder="الشارع، ورقم العمارة، والدور والشقة"
          maxLength={500}
          required
        />
        <TextField
          label="رقم الموبايل للتواصل"
          name="contactPhone"
          type="tel"
          autoComplete="tel"
          dir="ltr"
          defaultValue={phone}
          maxLength={30}
          required
        />
        <TextArea label="ملاحظات (اختياري)" name="notes" placeholder="مثلًا: من غير دهن" maxLength={500} />
      </div>
      <div className={styles.summary}>
        {children}
        <p>الدفع كاش عند الاستلام. وهنكلمك نتفق على ميعاد التوصيل.</p>
        {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
        <Button type="submit" isPending={isPending}>
          {isPending ? 'بنسجل الأوردر…' : 'أكد الأوردر'}
        </Button>
      </div>
    </Form>
  )
}
