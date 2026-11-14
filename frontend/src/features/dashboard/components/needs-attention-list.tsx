import { CheckCircle2, ClipboardList, Hourglass, Receipt, type LucideIcon } from "lucide-react"
import { Fragment } from "react"
import { Link } from "react-router"
import { IconTile } from "@/components/shared/icon-tile"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from "@/components/ui/item"
import { formatHours, formatIdr, formatMonth, formatWibDate } from "@/lib/format"
import { ROUTES } from "@/lib/routes"
import type { Tone } from "@/lib/tone"
import type { AttentionItem } from "../api/dashboard.api"

interface Row {
  key: string
  icon: LucideIcon
  tone: Tone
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
        tone: "navy",
        title: `${formatMonth(item.month)} logbook submitted`,
        detail: `${item.className}, by ${item.tutorName}`,
        action: "Review",
        to: ROUTES.admin.logbook(item.logbookId),
      }
    case "invoice_unpaid":
      return {
        key: item.invoiceId,
        icon: Receipt,
        tone: "gold",
        title: `${item.number} is unpaid`,
        detail: `${item.studentName}, ${formatIdr(item.amount)}, issued ${formatWibDate(item.issuedAt)}`,
        action: "Open",
        to: `${ROUTES.admin.invoices}?status=unpaid`,
      }
    case "hours_low":
      return {
        key: item.enrollmentId,
        icon: Hourglass,
        tone: "destructive",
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
    <Card className="gap-0 py-0" aria-labelledby="needs-attention">
      <CardHeader className="border-b py-4">
        <CardTitle id="needs-attention" className="font-semibold">
          Needs your attention
        </CardTitle>
        <CardDescription>Sorted by what blocks someone else.</CardDescription>
      </CardHeader>

      <CardContent className="px-1 py-1">
        {items.length === 0 ? (
          <p className="flex items-center gap-2 px-3 py-5 text-sm text-muted-foreground">
            <CheckCircle2 className="size-4 text-success" aria-hidden />
            Nothing is waiting on you.
          </p>
        ) : (
          <ItemGroup className="gap-0">
            {items.map(toRow).map((row, index) => (
              <Fragment key={row.key}>
                {index > 0 && <ItemSeparator className="my-0" />}
                <Item>
                  <ItemMedia>
                    <IconTile icon={row.icon} tone={row.tone} />
                  </ItemMedia>
                  <ItemContent className="min-w-0">
                    <ItemTitle className="truncate">{row.title}</ItemTitle>
                    <ItemDescription className="truncate">{row.detail}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    <Button variant="outline" size="sm" render={<Link to={row.to} />}>
                      {row.action}
                    </Button>
                  </ItemActions>
                </Item>
              </Fragment>
            ))}
          </ItemGroup>
        )}
      </CardContent>
    </Card>
  )
}
