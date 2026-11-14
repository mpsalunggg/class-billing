import { ClipboardList } from "lucide-react"
import { useSearchParams } from "react-router"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { LogbookStatus } from "../api/logbooks.api"
import { LogbooksTable } from "../components/logbooks-table"
import { useLogbooks } from "../hooks/use-logbooks"

const FILTERS = [
  { value: "submitted", label: "Waiting for review" },
  { value: "changes_requested", label: "Sent back" },
  { value: "approved", label: "Approved" },
  { value: "all", label: "All" },
] as const

type Filter = (typeof FILTERS)[number]["value"]

function isFilter(value: string | null): value is Filter {
  return FILTERS.some((filter) => filter.value === value)
}

export function LogbooksPage() {
  const [params, setParams] = useSearchParams()
  const status = params.get("status")
  const filter: Filter = isFilter(status) ? status : "submitted"
  const logbooks = useLogbooks(filter === "all" ? undefined : (filter satisfies LogbookStatus))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Logbooks"
        description="Tutors submit each class's logbook when the month ends. Students see a logbook only after you approve it."
      />

      <Tabs value={filter} onValueChange={(value) => setParams({ status: value as Filter }, { replace: true })}>
        <TabsList>
          {FILTERS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {logbooks.isPending ? (
        <TableSkeleton />
      ) : logbooks.isError ? (
        <ErrorState error={logbooks.error} onRetry={() => void logbooks.refetch()} />
      ) : logbooks.data.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={filter === "submitted" ? "Nothing to review" : "No logbooks here"}
          description={filter === "submitted" ? "Submitted logbooks show up here for approval." : undefined}
        />
      ) : (
        <LogbooksTable logbooks={logbooks.data} />
      )}
    </div>
  )
}
