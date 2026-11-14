import { CalendarCheck, ClipboardList, Plus, Receipt, Users } from "lucide-react"
import { Link } from "react-router"
import { ErrorState } from "@/components/shared/error-state"
import { HeroBanner } from "@/components/shared/hero-banner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/features/auth"
import { formatIdr, formatMonth } from "@/lib/format"
import { ROUTES } from "@/lib/routes"
import type { Dashboard } from "../api/dashboard.api"
import { ClassProfitabilityTable } from "../components/class-profitability-table"
import { NeedsAttentionList } from "../components/needs-attention-list"
import { StatTiles } from "../components/stat-tiles"
import { useDashboard } from "../hooks/use-dashboard"

export function DashboardPage() {
  const { me } = useAuth()
  const dashboard = useDashboard()
  const firstName = me?.fullName.split(" ")[0]

  if (dashboard.isPending) {
    return (
      <div className="space-y-6" aria-busy aria-label="Loading">
        <div className="grid gap-6 xl:grid-cols-3">
          <Skeleton className="h-52 rounded-xl xl:col-span-2" />
          <Skeleton className="h-52 rounded-xl" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }
  if (dashboard.isError) return <ErrorState error={dashboard.error} onRetry={() => void dashboard.refetch()} />

  const { stats, attention, classes, month } = dashboard.data

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <HeroBanner
          className="xl:col-span-2"
          title={`Welcome back, ${firstName}`}
          description={`Here's what needs you today. Figures are for ${formatMonth(month)}, in WIB.`}
          stats={[
            { icon: Users, tone: "gold", label: "Active students", value: `${stats.students.active} of ${stats.students.seats}` },
            {
              icon: Receipt,
              tone: stats.unpaidInvoices.count > 0 ? "destructive" : "success",
              label: "Unpaid invoices",
              value: `${stats.unpaidInvoices.count}, ${formatIdr(stats.unpaidInvoices.amount)}`,
            },
          ]}
        />
        <QuickActions dashboard={dashboard.data} />
      </div>

      <StatTiles stats={stats} />
      <div className="grid gap-6 xl:grid-cols-2">
        <NeedsAttentionList items={attention} />
        <ClassProfitabilityTable classes={classes} />
      </div>
    </div>
  )
}

function QuickActions({ dashboard }: { dashboard: Dashboard }) {
  const toReview = dashboard.attention.filter((item) => item.type === "logbook_submitted").length
  const { done, total } = dashboard.stats.lessonsThisMonth

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-lg font-semibold">Starting a new group?</CardTitle>
        <CardDescription>Set its tutor, capacity, package and rates in one step.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button className="w-full" render={<Link to={ROUTES.admin.classes} />}>
          <Plus aria-hidden />
          Create a class
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Link
            to={`${ROUTES.admin.logbooks}?status=submitted`}
            className="rounded-lg border p-3 text-center transition-colors hover:bg-muted/60"
          >
            <ClipboardList className="mx-auto size-4 text-muted-foreground" aria-hidden />
            <p className="mt-1 text-2xl font-semibold tabular-nums">{toReview}</p>
            <p className="text-xs text-muted-foreground">Logbooks to review</p>
          </Link>
          <Link to={ROUTES.admin.schedules} className="rounded-lg border p-3 text-center transition-colors hover:bg-muted/60">
            <CalendarCheck className="mx-auto size-4 text-muted-foreground" aria-hidden />
            <p className="mt-1 text-2xl font-semibold tabular-nums">
              {done}
              <span className="text-base font-normal text-muted-foreground">/{total}</span>
            </p>
            <p className="text-xs text-muted-foreground">Lessons taught</p>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
