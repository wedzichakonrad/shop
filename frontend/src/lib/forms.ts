import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'

import { isApiError } from './api'

/**
 * Maps API field errors (e.g. `shipping.postalCode`) onto react-hook-form fields and
 * returns a general message for anything that is not tied to a single field.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): string {
  if (!isApiError(error)) return 'Coś poszło nie tak. Spróbuj ponownie.'
  const entries = Object.entries(error.fields)
  for (const [field, message] of entries) setError(field as Path<T>, { message })
  return entries.length > 0 ? '' : error.message
}
