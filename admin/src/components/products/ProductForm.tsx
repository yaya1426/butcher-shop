import { Form } from 'react-router'
import type { Label, Product } from '../../api/catalog.ts'
import { toPoundsText } from '../../lib/money.ts'
import { Button } from '../ui/Button.tsx'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import { FormActions } from '../ui/FormActions.tsx'
import { Select } from '../ui/Select.tsx'
import { TextArea } from '../ui/TextArea.tsx'
import { TextField } from '../ui/TextField.tsx'
import styles from './ProductForm.module.css'

type Props = {
  /** Missing for a new product. The category and variant of an existing one do not change. */
  product: Product | null
  categories: Label[]
  variants: Label[]
  error?: string | undefined
  isPending: boolean
  /** The list to go back to. */
  backTo: string
}

export function ProductForm({ product, categories, variants, error, isPending, backTo }: Props) {
  return (
    <Form method="post" className={styles.form}>
      {!product && (
        <>
          <Select label="الكاتيجوري" name="categoryId" options={categories} required />
          <Select label="الفاريشن" name="variantId" options={variants} required />
        </>
      )}
      <TextField
        label="سعر الكيلو بالجنيه"
        name="price"
        defaultValue={product ? toPoundsText(product.pricePerKgPiasters) : ''}
        inputMode="decimal"
        maxLength={10}
        autoComplete="off"
        required
      />
      <TextArea
        label="الوصف (اختياري)"
        name="description"
        defaultValue={product?.description ?? ''}
        maxLength={1000}
      />
      {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
      <FormActions>
        <Button type="submit" isPending={isPending}>
          {isPending ? 'بيحفظ…' : 'حفظ'}
        </Button>
        <ButtonLink variant="secondary" to={backTo}>
          رجوع
        </ButtonLink>
      </FormActions>
    </Form>
  )
}
