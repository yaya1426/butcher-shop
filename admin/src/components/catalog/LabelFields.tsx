import type { LabelInput } from '../../api/catalog.ts'
import { TextField } from '../ui/TextField.tsx'

export function LabelFields({ label }: { label: LabelInput }) {
  return (
    <>
      <TextField label="الاسم" name="name" defaultValue={label.name} maxLength={60} autoComplete="off" required />
      <TextField
        label="الترتيب (الأصغر بيظهر الأول)"
        name="sortOrder"
        defaultValue={label.sortOrder}
        inputMode="numeric"
        maxLength={4}
        autoComplete="off"
        required
      />
    </>
  )
}
