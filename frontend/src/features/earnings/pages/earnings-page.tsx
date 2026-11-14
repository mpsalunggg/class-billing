import { Wallet } from "lucide-react"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { EarningsTable } from "../components/earnings-table"
import { EarningsTiles } from "../components/earnings-tiles"
import { useEarnings } from "../hooks/use-earnings"

export function EarningsPage() {
  const earnings = useEarnings()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Earnings"
        description="You earn your tutor rate for each lesson hour, once the month's logbook is approved."
      />

      {earnings.isPending ? (
        <TableSkeleton rows={4} />
      ) : earnings.isError ? (
        <ErrorState error={earnings.error} onRetry={() => void earnings.refetch()} />
      ) : earnings.data.lessons.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Nothing to show yet"
          description="Once you teach a lesson and its logbook is submitted, what it pays appears here."
        />
      ) : (
        <div className="space-y-6">
          <EarningsTiles earnings={earnings.data} />
          <EarningsTable lessons={earnings.data.lessons} earnedToDate={earnings.data.summary.earnedToDate} />
        </div>
      )}
    </div>
  )
}
