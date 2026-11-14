import { CalendarCheck, Receipt, TrendingUp, Users } from "lucide-react"
import { StatCard } from "@/components/shared/stat-card"
import { formatHours, formatIdr } from "@/lib/format"
import type { DashboardStats } from "../api/dashboard.api"

export function StatTiles({ stats }: { stats: DashboardStats }) {
  const { unpaidInvoices, students, lessonsThisMonth, marginToDate } = stats

  const tiles = [
    {
      icon: Receipt,
      tone: "gold" as const,
      label: "Unpaid invoices",
      value: formatIdr(unpaidInvoices.amount),
      meta:
        unpaidInvoices.count === 0
          ? "All invoices are paid"
          : `${unpaidInvoices.count} ${unpaidInvoices.count === 1 ? "invoice" : "invoices"}, oldest ${unpaidInvoices.oldestDays} ${unpaidInvoices.oldestDays === 1 ? "day" : "days"}`,
    },
    {
      icon: Users,
      tone: "navy" as const,
      label: "Active students",
      value: `${students.active} of ${students.seats}`,
      meta: students.pending ? `${students.pending} waiting for payment` : "seats taken by paid students",
    },
    {
      icon: CalendarCheck,
      tone: "success" as const,
      label: "Lessons this month",
      value: `${lessonsThisMonth.done} / ${lessonsThisMonth.total}`,
      meta: `${formatHours(lessonsThisMonth.hoursTaught)} taught`,
    },
    {
      icon: TrendingUp,
      tone: marginToDate < 0 ? ("destructive" as const) : ("success" as const),
      label: "Margin to date",
      value: formatIdr(marginToDate),
      meta: "Paid in minus tutor earnings",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tiles.map((tile) => (
        <StatCard key={tile.label} {...tile} />
      ))}
    </div>
  )
}
