/** Reads a text field of a submitted form, trimmed; empty when the field is absent. */
export function readTextField(form: FormData, name: string): string {
  return String(form.get(name) ?? '').trim();
}
