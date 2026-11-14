import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours, formatWibDate, formatWibRange } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Lesson } from "../api/lessons.api"

export function LessonsTable({ lessons, onCancel }: { lessons: Lesson[]; onCancel: (lesson: Lesson) => void }) {
  // Lessons can only be cancelled before they start.
  const [now] = useState(() => Date.now())

  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Date</TableHead>
            <TableHead>Time (WIB)</TableHead>
            <TableHead>Class</TableHead>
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
            return (
              <TableRow key={lesson.id} className={cn(cancelled && "text-muted-foreground")}>
                <TableCell className="pl-4 font-medium">{formatWibDate(lesson.startAt)}</TableCell>
                <TableCell className="tabular-nums">
                  <span className={cn(cancelled && "line-through")}>{formatWibRange(lesson.startAt, lesson.endAt)}</span>
                </TableCell>
                <TableCell>
                  <p>{lesson.className}</p>
                  <p className="text-xs text-muted-foreground">{lesson.tutor.fullName}</p>
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatHours(lesson.hours)}</TableCell>
                <TableCell>
                  <LessonStatus lesson={lesson} />
                </TableCell>
                <TableCell className="text-sm">
                  <EntryState lesson={lesson} />
                </TableCell>
                <TableCell className="pr-4 text-right">
                  {!cancelled && new Date(lesson.startAt).getTime() > now && (
                    <Button variant="ghost" size="sm" onClick={() => onCancel(lesson)}>
                      Cancel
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

function LessonStatus({ lesson }: { lesson: Lesson }) {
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
  if (lesson.status === "cancelled") return <span>Not counted</span>
  if (!lesson.hasEnded) return <span className="text-muted-foreground">After the lesson</span>
  return lesson.hasEntry ? <span>Written</span> : <span className="font-medium text-destructive">Missing</span>
}
