import type { FieldValues, Path, UseFormSetError } from "react-hook-form"
import { ApiError } from "./api-client"

/**
 * Shows the API's `validation_failed` details on the matching fields. Returns
 * false when the error isn't field-level, so the caller can show it elsewhere.
 */
export function applyApiError<T extends FieldValues>(setError: UseFormSetError<T>, error: unknown): boolean {
  if (!(error instanceof ApiError) || !error.details) return false
  for (const [field, message] of Object.entries(error.details)) {
    setError(field as Path<T>, { type: "server", message })
  }
  return true
}
