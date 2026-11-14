import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth"
import { formatMonth } from "@/lib/format"
import { ClassProfitabilityTable } from "../components/class-profitability-table"
import { NeedsAttentionList } from "../components/needs-attention-list"
import { StatTiles } from "../components/stat-tiles"
import { useDashboard } from "../hooks/use-dashboard"

export function DashboardPage() {
  const { me } = useAuth()
  const dashboard = useDashboard()
  const firstName = me?.fullName.split(" ")[0]

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description={dashboard.data ? `Here's what needs you today. Figures are for ${formatMonth(dashboard.data.month)}, in WIB.` : undefined}
      />

      {dashboard.isPending ? (
        <div className="space-y-6" aria-busy aria-label="Loading">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28" />
            ))}
          </div>
          <Skeleton className="h-64" />
        </div>
      ) : dashboard.isError ? (
        <ErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} />
      ) : (
        <>
          <StatTiles stats={dashboard.data.stats} />
          <div className="grid gap-6 xl:grid-cols-2">
            <NeedsAttentionList items={dashboard.data.attention} />
            <ClassProfitabilityTable classes={dashboard.data.classes} />
          </div>
        </>
      )}
    </div>
  )
}
