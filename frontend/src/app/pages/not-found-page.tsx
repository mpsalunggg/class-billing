import { Compass } from "lucide-react"
import { Link } from "react-router"
import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh items-center justify-center px-6">
      <EmptyState
        icon={Compass}
        title="This page doesn't exist"
        description="The link may be old or mistyped."
        action={<Button render={<Link to="/" />}>Go to your home page</Button>}
      />
    </div>
  )
}
