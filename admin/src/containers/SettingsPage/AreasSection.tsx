import { useFetcher } from 'react-router'
import type { DeliveryArea } from '../../api/settings.ts'
import { AreaList } from '../../components/settings/AreaList.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { TextField } from '../../components/ui/TextField.tsx'
import type { areasAction } from './SettingsPage.data.ts'
import styles from './SettingsPage.module.css'

export function AreasSection({ areas }: { areas: DeliveryArea[] }) {
  const fetcher = useFetcher<typeof areasAction>()
  const result = fetcher.data
  const isPending = fetcher.state !== 'idle'
  const action = '/settings/areas'
  return (
    <section className={styles.areas}>
      <h2>مناطق التوصيل</h2>
      <AreaList
        areas={areas}
        isPending={isPending}
        onRemove={({ id }) => void fetcher.submit({ id }, { method: 'delete', action })}
      />
      <fetcher.Form method="post" action={action} className={styles.add}>
        {/* Empty again after it is saved. */}
        <TextField key={result && 'savedAt' in result ? result.savedAt : 0} label="منطقة جديدة" name="name" maxLength={60} autoComplete="off" required />
        <Button type="submit" isPending={isPending}>
          ضيف
        </Button>
      </fetcher.Form>
      {!isPending && result && 'error' in result && <ErrorMessage>{result.error}</ErrorMessage>}
    </section>
  )
}
