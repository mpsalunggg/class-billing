import { CalendarClock, ChevronRight, CircleAlert, ClipboardList, Hourglass } from "lucide-react"
import { Fragment } from "react"
import { Link } from "react-router"
import { HoursRemaining } from "@/components/shared/hours-remaining"
import { IconTile } from "@/components/shared/icon-tile"
import { StatusBadge } from "@/components/shared/status-badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemSeparator, ItemTitle } from "@/components/ui/item"
import type { Lesson } from "@/features/lessons"
import type { LogbookSummary } from "@/features/logbooks"
import { formatHours, formatIdr, formatMonth, formatWibDate, formatWibRange } from "@/lib/format"
import { ROUTES } from "@/lib/routes"
import { toneFor } from "@/lib/tone"
import type { MyEnrollment } from "../api/students.api"

interface EnrollmentPanelProps {
  enrollment: MyEnrollment
  /** The class's lessons that haven't ended yet, soonest first. */
  upcoming: Lesson[]
  logbooks: LogbookSummary[]
}

export function EnrollmentPanel({ enrollment, upcoming, logbooks }: EnrollmentPanelProps) {
  const { class: cls, hours, estimate } = enrollment
  const pending = enrollment.status === "pending"
  const outOfHours = !pending && hours.left <= 0

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-center gap-3">
          <IconTile label={cls.name} tone={toneFor(cls.name)} />
          <div className="min-w-0 space-y-0.5">
            <CardTitle className="font-semibold">{cls.name}</CardTitle>
            <CardDescription>with {cls.tutorName}</CardDescription>
          </div>
        </div>
        <CardAction>
          <StatusBadge status={enrollment.status} />
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-6">
        <InvoiceNotice enrollment={enrollment} />

        {!pending && (
          <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Hours</h3>
              <HoursRemaining left={hours.left} bought={hours.bought} />
              {!outOfHours && (
                <p className="text-sm text-muted-foreground">
                  {estimate?.runsOutOn
                    ? `Enough for ${estimate.lessonsLeft} more ${estimate.lessonsLeft === 1 ? "lesson" : "lessons"}, through ${formatWibDate(estimate.runsOutOn)}.`
                    : "Enough for every lesson scheduled so far."}
                </p>
              )}
            </div>

            {/* At 0 hours the schedule is hidden, but approved logbooks stay readable (DECISIONS §3). */}
            <div className="grid gap-6 md:grid-cols-2">
              {!outOfHours && <UpcomingLessons lessons={upcoming} />}
              <ApprovedLogbooks logbooks={logbooks} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function InvoiceNotice({ enrollment }: { enrollment: MyEnrollment }) {
  const { status, hours, openInvoice } = enrollment
  const outOfHours = status === "active" && hours.left <= 0

  if (status === "pending" && openInvoice) {
    return (
      <Alert variant="warning">
        <Hourglass aria-hidden />
        <AlertTitle>Seat reserved, waiting for payment</AlertTitle>
        <AlertDescription>
          Pay {openInvoice.number} ({formatIdr(openInvoice.amount)}) for {formatHours(openInvoice.hours)}. The schedule
          and logbooks open as soon as the admin confirms it. <Link to={ROUTES.student.invoices}>See invoices</Link>
        </AlertDescription>
      </Alert>
    )
  }
  if (outOfHours) {
    return (
      <Alert variant="destructive">
        <CircleAlert aria-hidden />
        <AlertTitle>Your hours have run out</AlertTitle>
        <AlertDescription>
          The schedule is hidden until a renewal is paid; approved logbooks stay readable.{" "}
          {openInvoice
            ? `${openInvoice.number} (${formatIdr(openInvoice.amount)}) is waiting for payment.`
            : "Ask the admin for a renewal invoice."}
        </AlertDescription>
      </Alert>
    )
  }
  if (openInvoice) {
    return (
      <Alert>
        <CircleAlert aria-hidden />
        <AlertTitle>Renewal issued</AlertTitle>
        <AlertDescription>
          {openInvoice.number} adds {formatHours(openInvoice.hours)} for {formatIdr(openInvoice.amount)} once it's paid.
        </AlertDescription>
      </Alert>
    )
  }
  return null
}

function UpcomingLessons({ lessons }: { lessons: Lesson[] }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Upcoming lessons</h3>
      {lessons.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarClock className="size-4" aria-hidden />
          Nothing scheduled yet.
        </p>
      ) : (
        <ItemGroup className="gap-0 rounded-md border">
          {lessons.map((lesson, index) => {
            const cancelled = lesson.status === "cancelled"
            return (
              <Fragment key={lesson.id}>
                {index > 0 && <ItemSeparator className="my-0" />}
                <Item size="sm">
                  <ItemContent className={cancelled ? "line-through opacity-60" : undefined}>
                    <ItemTitle>{formatWibDate(lesson.startAt)}</ItemTitle>
                    <ItemDescription className="tabular-nums">{formatWibRange(lesson.startAt, lesson.endAt)}</ItemDescription>
                  </ItemContent>
                  <ItemActions>
                    {cancelled ? (
                      <StatusBadge status="cancelled" />
                    ) : (
                      <span className="text-sm text-muted-foreground tabular-nums">{formatHours(lesson.hours)}</span>
                    )}
                  </ItemActions>
                </Item>
              </Fragment>
            )
          })}
        </ItemGroup>
      )}
    </div>
  )
}

function ApprovedLogbooks({ logbooks }: { logbooks: LogbookSummary[] }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium">Logbooks</h3>
      {logbooks.length === 0 ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <ClipboardList className="size-4" aria-hidden />
          Your tutor's monthly logbooks appear here once approved.
        </p>
      ) : (
        <ItemGroup className="gap-0 rounded-md border">
          {logbooks.map((logbook, index) => (
            <Fragment key={logbook.id}>
              {index > 0 && <ItemSeparator className="my-0" />}
              <Item size="sm" render={<Link to={ROUTES.student.logbook(logbook.id)} />}>
                <ItemContent>
                  <ItemTitle>{formatMonth(logbook.month)}</ItemTitle>
                </ItemContent>
                <ItemActions className="text-sm text-muted-foreground">
                  {logbook.entryCount} {logbook.entryCount === 1 ? "lesson" : "lessons"}
                  <ChevronRight className="size-4" aria-hidden />
                </ItemActions>
              </Item>
            </Fragment>
          ))}
        </ItemGroup>
      )}
    </div>
  )
}
