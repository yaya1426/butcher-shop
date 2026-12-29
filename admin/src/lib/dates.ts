const format = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Cairo',
})

/** The shop's time, wherever the browser is. */
export function formatDateTime(date: string) {
  return format.format(new Date(date))
}
