import { CircleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api-client"
import { EmptyState } from "./empty-state"

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const apiError = error instanceof ApiError ? error : null

  // The API message names the thing ("Logbook not found."); the description says what to do.
  // Trying again won't change these answers, so there's no retry.
  if (apiError?.status === 404) {
    return (
      <EmptyState
        illustration="not-found"
        title={withoutPeriod(apiError.message)}
        description="It may have been removed, or the link is wrong."
      />
    )
  }
  if (apiError?.status === 401 || apiError?.status === 403) {
    return (
      <EmptyState
        illustration="forbidden"
        title={withoutPeriod(apiError.message)}
        description="Your account can't open this. Ask your admin if you think it should."
      />
    )
  }

  return (
    <EmptyState
      icon={CircleAlert}
      title="This didn't load"
      description={apiError ? apiError.message : "Check your connection and try again."}
      action={
        onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  )
}

function withoutPeriod(text: string): string {
  return text.replace(/\.$/, "")
}
