import { useId } from 'react'
import { Button } from '../ui/Button.tsx'
import { ErrorMessage } from '../ui/ErrorMessage.tsx'
import styles from './ProductImageField.module.css'

type Props = {
  imageUrl: string | null
  error?: string | undefined
  isPending: boolean
  onChoose: (photo: File) => void
  onRemove: () => void
}

export function ProductImageField({ imageUrl, error, isPending, onChoose, onRemove }: Props) {
  const id = useId()
  return (
    <section className={styles.field} aria-busy={isPending}>
      <h2 className={styles.title}>صورة الصنف</h2>
      {imageUrl ? (
        <img src={imageUrl} alt="صورة الصنف دلوقتي" className={styles.photo} />
      ) : (
        <p className={styles.empty}>مفيش صورة. المتجر بيعرض رسمة بدالها.</p>
      )}
      <label htmlFor={id}>{imageUrl ? 'غير الصورة' : 'اختار صورة'}</label>
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={isPending}
        className={styles.input}
        onChange={(event) => {
          const photo = event.target.files?.[0]
          if (photo) onChoose(photo)
          // The same file can be chosen again after an error.
          event.target.value = ''
        }}
      />
      {isPending && <output>بيحفظ الصورة…</output>}
      {error && !isPending && <ErrorMessage>{error}</ErrorMessage>}
      {imageUrl && (
        <div>
          <Button variant="secondary" disabled={isPending} onClick={onRemove}>
            شيل الصورة
          </Button>
        </div>
      )}
    </section>
  )
}
