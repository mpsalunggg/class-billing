import { FileSearch } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "./empty-state"

/** A page past the end of a list that isn't empty, e.g. after its last row was paid or filtered away. */
export function PageOutOfRange({ onFirstPage }: { onFirstPage: () => void }) {
  return (
    <EmptyState
      icon={FileSearch}
      title="Nothing on this page"
      description="The list is shorter than this page now."
      action={
        <Button variant="outline" onClick={onFirstPage}>
          Back to page 1
        </Button>
      }
    />
  )
}
