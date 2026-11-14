import { useState } from "react"
import { Link } from "react-router"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Lesson } from "../api/lessons.api"
import { formatHours, formatWibDate, formatWibRange } from "@/lib/format"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"

interface TutorLessonsTableProps {
  lessons: Lesson[]
  onCancel: (lesson: Lesson) => void
}

/** The tutor's month: what happened, what still needs an entry, and what can be cancelled. */
export function TutorLessonsTable({ lessons, onCancel }: TutorLessonsTableProps) {
  const [now] = useState(() => Date.now())

  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Date</TableHead>
            <TableHead>Time (WIB)</TableHead>
            <TableHead className="text-right">Hours</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Logbook entry</TableHead>
            <TableHead className="pr-4 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lessons.map((lesson) => {
            const cancelled = lesson.status === "cancelled"
            const upcoming = new Date(lesson.startAt).getTime() > now
            return (
              <TableRow key={lesson.id} className={cn(cancelled && "text-muted-foreground")}>
                <TableCell className="pl-4 font-medium">{formatWibDate(lesson.startAt)}</TableCell>
                <TableCell className="tabular-nums">
                  <span className={cn(cancelled && "line-through")}>
                    {formatWibRange(lesson.startAt, lesson.endAt)}
                  </span>
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatHours(lesson.hours)}</TableCell>
                <TableCell>
                  <Status lesson={lesson} />
                </TableCell>
                <TableCell className="text-sm">
                  <EntryState lesson={lesson} />
                </TableCell>
                <TableCell className="pr-4 text-right">
                  {!cancelled && upcoming && (
                    <Button variant="ghost" size="sm" onClick={() => onCancel(lesson)}>
                      Cancel
                    </Button>
                  )}
                  {!cancelled && lesson.hasEnded && !lesson.hasEntry && (
                    <Button variant="outline" size="sm" render={<Link to={`${ROUTES.tutor.logbook}?lesson=${lesson.id}`} />}>
                      Write entry
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}

function Status({ lesson }: { lesson: Lesson }) {
  if (lesson.status === "cancelled") {
    return (
      <div>
        <Badge variant="destructive">Cancelled</Badge>
        {lesson.cancelReason && <p className="mt-1 max-w-48 text-xs">{lesson.cancelReason}</p>}
      </div>
    )
  }
  return lesson.hasEnded ? <Badge variant="success">Done</Badge> : <Badge variant="outline">Scheduled</Badge>
}

function EntryState({ lesson }: { lesson: Lesson }) {
  if (lesson.status === "cancelled") return <span>Not needed</span>
  if (!lesson.hasEnded) return <span className="text-muted-foreground">After the lesson</span>
  return lesson.hasEntry ? (
    <Badge variant="success">Written</Badge>
  ) : (
    <Badge variant="warning">To write</Badge>
  )
}
