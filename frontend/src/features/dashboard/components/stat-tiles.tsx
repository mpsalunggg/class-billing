import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatHours, formatIdr } from "@/lib/format"
import type { DashboardStats } from "../api/dashboard.api"

export function StatTiles({ stats }: { stats: DashboardStats }) {
  const { unpaidInvoices, students, lessonsThisMonth, marginToDate } = stats

  const tiles = [
    {
      label: "Unpaid invoices",
      value: formatIdr(unpaidInvoices.amount),
      meta:
        unpaidInvoices.count === 0
          ? "All invoices are paid"
          : `${unpaidInvoices.count} ${unpaidInvoices.count === 1 ? "invoice" : "invoices"}, oldest ${unpaidInvoices.oldestDays} ${unpaidInvoices.oldestDays === 1 ? "day" : "days"}`,
    },
    {
      label: "Active students",
      value: `${students.active} of ${students.seats}`,
      meta: students.pending ? `${students.pending} waiting for payment` : "seats taken by paid students",
    },
    {
      label: "Lessons this month",
      value: `${lessonsThisMonth.done} / ${lessonsThisMonth.total}`,
      meta: `${formatHours(lessonsThisMonth.hoursTaught)} taught`,
    },
    { label: "Margin to date", value: formatIdr(marginToDate), meta: "Paid in minus tutor earnings" },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => (
        <Card key={tile.label} className="gap-2">
          <CardHeader>
            <CardDescription>{tile.label}</CardDescription>
            <CardTitle className="text-2xl font-semibold tracking-tight tabular-nums">{tile.value}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">{tile.meta}</CardContent>
        </Card>
      ))}
    </div>
  )
}
