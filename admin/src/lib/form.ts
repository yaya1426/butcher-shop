/** The text of a form field, or nothing when the form does not have it. */
export function readText(form: FormData, name: string) {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}
