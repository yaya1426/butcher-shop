import { useActionData, useLoaderData, useNavigation } from 'react-router'
import { SettingsForm } from '../../components/settings/SettingsForm.tsx'
import { ErrorMessage } from '../../components/ui/ErrorMessage.tsx'
import { SuccessMessage } from '../../components/ui/SuccessMessage.tsx'
import { AreasSection } from './AreasSection.tsx'
import type { settingsAction, settingsLoader } from './SettingsPage.data.ts'
import styles from './SettingsPage.module.css'

export function SettingsPage() {
  const { settings } = useLoaderData<typeof settingsLoader>()
  const result = useActionData<typeof settingsAction>()
  const isPending = useNavigation().formMethod === 'POST'
  return (
    <div className={styles.page}>
      <title>الإعدادات | كيلو وربع</title>
      <h1>الإعدادات</h1>
      <SettingsForm settings={settings} isPending={isPending}>
        {!isPending && result && 'error' in result && <ErrorMessage>{result.error}</ErrorMessage>}
        {!isPending && result && 'message' in result && <SuccessMessage>{result.message}</SuccessMessage>}
      </SettingsForm>
      <AreasSection areas={settings.areas} />
    </div>
  )
}
