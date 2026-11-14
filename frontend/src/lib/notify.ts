import { toast } from "sonner"
import { ApiError } from "./api-client"

export function notifyError(error: unknown) {
  toast.error(error instanceof ApiError ? error.message : "Something went wrong. Please try again.")
}
