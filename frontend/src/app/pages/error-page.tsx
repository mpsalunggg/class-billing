import { TriangleAlert } from "lucide-react"
import { useRouteError } from "react-router"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"

export function ErrorPage() {
  const error = useRouteError()
  if (import.meta.env.DEV) console.error(error)

  return (
    <div className="flex min-h-svh items-center justify-center px-6">
      <EmptyState
        icon={TriangleAlert}
        title="Something went wrong"
        description="Reload the page. If it keeps happening, tell your admin what you were doing."
        action={<Button onClick={() => window.location.reload()}>Reload page</Button>}
      />
    </div>
  )
}
