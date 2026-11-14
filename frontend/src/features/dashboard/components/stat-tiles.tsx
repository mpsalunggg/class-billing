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
    <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-lg border bg-card p-4">
          <dt className="text-sm text-muted-foreground">{tile.label}</dt>
          <dd className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{tile.value}</dd>
          <dd className="mt-1 text-xs text-muted-foreground">{tile.meta}</dd>
        </div>
      ))}
    </dl>
  )
}
