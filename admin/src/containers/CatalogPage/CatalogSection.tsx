import { useState } from 'react'
import { useFetcher } from 'react-router'
import type { Label, LabelInput, LabelKind } from '../../api/catalog.ts'
import { LabelFields } from '../../components/catalog/LabelFields.tsx'
import { LabelList } from '../../components/catalog/LabelList.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Dialog } from '../../components/ui/Dialog.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { FormActions } from '../../components/ui/FormActions.tsx'
import type { catalogAction } from './CatalogPage.data.ts'
import styles from './CatalogPage.module.css'

type Props = { kind: LabelKind; title: string; hint: string; labels: Label[] }
type OpenDialog = { number: number; intent: 'save' | 'delete'; label: LabelInput & { id?: number } }

export function CatalogSection({ kind, title, hint, labels }: Props) {
  const [lastDialog, setDialog] = useState<OpenDialog>()
  // A new one for every dialog, so none starts with the error of the one before.
  const fetcher = useFetcher<typeof catalogAction>({ key: `${kind}-${lastDialog?.number ?? 0}` })
  const result = fetcher.data
  const isPending = fetcher.state !== 'idle'
  // The dialog stays until the list behind it shows the change.
  const isSaved =
    !isPending && result && 'savedDialog' in result && result.savedDialog === lastDialog?.number
  const [closedDialog, setClosedDialog] = useState(0)
  const dialog = isSaved || lastDialog?.number === closedDialog ? undefined : lastDialog

  const open = (intent: OpenDialog['intent'], label: OpenDialog['label']) =>
    setDialog({ number: (lastDialog?.number ?? 0) + 1, intent, label })
  const close = () => {
    // Not while saving: a refusal would go unseen.
    if (!isPending) setClosedDialog(lastDialog?.number ?? 0)
  }

  return (
    <section aria-label={title} className={styles.section}>
      <div className={styles.heading}>
        <h2>{title}</h2>
        <Button onClick={() => open('save', { name: '', sortOrder: 0 })}>إضافة</Button>
      </div>
      <p className={styles.hint}>{hint}</p>
      {labels.length === 0 ? (
        <p>لسه مفيش حاجة هنا. ابدأ بزرار «إضافة».</p>
      ) : (
        <LabelList
          labels={labels}
          onEdit={(label) => open('save', label)}
          onDelete={(label) => open('delete', label)}
        />
      )}

      {dialog && (
        <Dialog key={dialog.number} title={dialogTitle(dialog)} onClose={close}>
          <fetcher.Form method="post" className={styles.form}>
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="intent" value={dialog.intent} />
            <input type="hidden" name="id" value={dialog.label.id ?? ''} />
            <input type="hidden" name="dialog" value={dialog.number} />
            {dialog.intent === 'save' ? <LabelFields label={dialog.label} /> : <p>المسح نهائي ومش هينفع يرجع.</p>}
            {result && 'error' in result && !isPending && <ErrorMessage>{result.error}</ErrorMessage>}
            <FormActions>
              <Button type="submit" isPending={isPending}>
                {dialog.intent === 'save' ? 'حفظ' : 'مسح'}
              </Button>
              <Button variant="secondary" disabled={isPending} onClick={close}>
                رجوع
              </Button>
            </FormActions>
          </fetcher.Form>
        </Dialog>
      )}
    </section>
  )
}

function dialogTitle({ intent, label }: OpenDialog) {
  if (intent === 'delete') return `تمسح «${label.name}»؟`
  return label.id ? `تعديل «${label.name}»` : 'إضافة جديد'
}
