import { CheckCircle2, ClipboardList, Hourglass, Receipt, type LucideIcon } from "lucide-react"
import { Link } from "react-router"
import { Button } from "@/components/ui/button"
import { formatHours, formatIdr, formatMonth, formatWibDate } from "@/lib/format"
import { ROUTES } from "@/lib/routes"
import type { AttentionItem } from "../api/dashboard.api"

interface Row {
  key: string
  icon: LucideIcon
  title: string
  detail: string
  action: string
  to: string
}

function toRow(item: AttentionItem): Row {
  switch (item.type) {
    case "logbook_submitted":
      return {
        key: item.logbookId,
        icon: ClipboardList,
        title: `${formatMonth(item.month)} logbook submitted`,
        detail: `${item.className}, by ${item.tutorName}`,
        action: "Review",
        to: ROUTES.admin.logbook(item.logbookId),
      }
    case "invoice_unpaid":
      return {
        key: item.invoiceId,
        icon: Receipt,
        title: `${item.number} is unpaid`,
        detail: `${item.studentName}, ${formatIdr(item.amount)}, issued ${formatWibDate(item.issuedAt)}`,
        action: "Open",
        to: `${ROUTES.admin.invoices}?status=unpaid`,
      }
    case "hours_low":
      return {
        key: item.enrollmentId,
        icon: Hourglass,
        title:
          item.hoursLeft > 0 ? `${item.studentName} has ${formatHours(item.hoursLeft)} left` : `${item.studentName} is out of hours`,
        detail: item.runsOutOn
          ? `The package runs out around ${formatWibDate(`${item.runsOutOn}T12:00:00+07:00`)}.`
          : "Their schedule is hidden until a renewal is paid.",
        action: "View",
        to: ROUTES.admin.students,
      }
  }
}

export function NeedsAttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <section className="rounded-lg border bg-card" aria-labelledby="needs-attention">
      <header className="border-b px-4 py-3">
        <h2 id="needs-attention" className="font-semibold">
          Needs your attention
        </h2>
        <p className="text-sm text-muted-foreground">Sorted by what blocks someone else.</p>
      </header>

      {items.length === 0 ? (
        <p className="flex items-center gap-2 px-4 py-6 text-sm text-muted-foreground">
          <CheckCircle2 className="size-4 text-success" aria-hidden />
          Nothing is waiting on you.
        </p>
      ) : (
        <ul className="divide-y">
          {items.map(toRow).map((row) => (
            <li key={row.key} className="flex items-center gap-3 px-4 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <row.icon className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{row.title}</p>
                <p className="truncate text-sm text-muted-foreground">{row.detail}</p>
              </div>
              <Button variant="outline" size="sm" render={<Link to={row.to} />}>
                {row.action}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
