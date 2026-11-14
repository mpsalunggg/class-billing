import { ArrowLeft } from "lucide-react"
import { Link, useParams } from "react-router"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Button } from "@/components/ui/button"
import { formatMonth } from "@/lib/format"
import { ROUTES } from "@/lib/routes"
import { LogbookEntries } from "../components/logbook-entries"
import { useLogbook } from "../hooks/use-logbooks"

/** A student reading an approved logbook. */
export function LogbookReaderPage() {
  const { logbookId = "" } = useParams()
  const logbook = useLogbook(logbookId)

  const back = (
    <Button variant="ghost" size="sm" render={<Link to={ROUTES.student.home} />}>
      <ArrowLeft aria-hidden />
      My class
    </Button>
  )

  if (logbook.isPending) return <TableSkeleton rows={5} />
  if (logbook.isError) {
    return (
      <div className="space-y-4">
        {back}
        <ErrorState error={logbook.error} onRetry={() => void logbook.refetch()} />
      </div>
    )
  }

  const data = logbook.data
  return (
    <div className="space-y-6">
      {back}
      <PageHeader
        title={`${formatMonth(data.month)} logbook`}
        description={`${data.class.name}, by ${data.tutor.fullName}. What each lesson covered and what to practise next.`}
      />
      <LogbookEntries entries={data.entries} />
    </div>
  )
}
