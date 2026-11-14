import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours, formatIdr, formatMonth, formatWibDate, formatWibRange } from "@/lib/format"
import type { EarningsLesson } from "../api/earnings.api"
import { groupByLogbook } from "./earnings-summary"

interface EarningsTableProps {
  lessons: EarningsLesson[]
  earnedToDate: number
}

/** What each lesson paid, grouped by the logbook that pays for it. */
export function EarningsTable({ lessons, earnedToDate }: EarningsTableProps) {
  const groups = groupByLogbook(lessons)

  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Lesson</TableHead>
            <TableHead>Logbook</TableHead>
            <TableHead className="text-right">Hours</TableHead>
            <TableHead className="text-right">Rate</TableHead>
            <TableHead className="pr-4 text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.flatMap((group) =>
            group.lessons.length === 1 ? (
              <LessonRow key={group.logbookId} lesson={group.lessons[0]} />
            ) : (
              <GroupRow key={group.logbookId} group={group} />
            ),
          )}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={4} className="pl-4 font-medium">
              Earned to date
            </TableCell>
            <TableCell className="pr-4 text-right font-medium tabular-nums">{formatIdr(earnedToDate)}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </Card>
  )
}

function LessonRow({ lesson }: { lesson: EarningsLesson }) {
  return (
    <TableRow>
      <TableCell className="pl-4">
        <p className="font-medium">{formatWibDate(lesson.startAt)}</p>
        <p className="text-xs text-muted-foreground">{formatWibRange(lesson.startAt, lesson.endAt)}</p>
      </TableCell>
      <TableCell>
        <LogbookBadge month={lesson.logbook.month} status={lesson.logbook.status} />
      </TableCell>
      <TableCell className="text-right tabular-nums">{formatHours(lesson.hours)}</TableCell>
      <TableCell className="text-right tabular-nums">{formatIdr(lesson.rate)}</TableCell>
      <TableCell className="pr-4 text-right tabular-nums">
        {lesson.logbook.status === "approved" ? formatIdr(lesson.amount) : <span className="text-muted-foreground">{formatIdr(lesson.amount)}</span>}
      </TableCell>
    </TableRow>
  )
}

function GroupRow({ group }: { group: ReturnType<typeof groupByLogbook>[number] }) {
  return (
    <TableRow>
      <TableCell className="pl-4">
        <p className="font-medium">
          {group.lessons.length} lessons in {formatMonth(group.month)}
        </p>
        <p className="text-xs text-muted-foreground">{group.lessons[0].className}</p>
      </TableCell>
      <TableCell>
        <LogbookBadge month={group.month} status={group.status} />
      </TableCell>
      <TableCell className="text-right tabular-nums">{formatHours(group.hours)}</TableCell>
      <TableCell className="text-right tabular-nums">{formatIdr(group.rate)}</TableCell>
      <TableCell className="pr-4 text-right font-medium tabular-nums">{formatIdr(group.amount)}</TableCell>
    </TableRow>
  )
}

function LogbookBadge({ month, status }: { month: string; status: EarningsLesson["logbook"]["status"] }) {
  if (status === "approved") {
    return <Badge variant="success">{formatMonth(month)}, approved</Badge>
  }
  return <Badge variant="warning">{formatMonth(month)}, in review</Badge>
}
