import { CalendarDays } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatHours, formatWibDate, formatWibRange } from "@/lib/format"
import type { Lesson } from "../api/lessons.api"

interface NextLessonCardProps {
  lesson: Lesson
  /** How many students hold a seat in the lesson's class. */
  seatsTaken?: number
  onCancel: (lesson: Lesson) => void
}

/** The next lesson the tutor still has to teach. */
export function NextLessonCard({ lesson, seatsTaken, onCancel }: NextLessonCardProps) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Next lesson</CardTitle>
        <CardDescription>{formatWibDate(lesson.startAt)}</CardDescription>
        <CardAction>
          <Badge variant="outline">{formatHours(lesson.hours)}</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xl font-semibold tracking-tight tabular-nums">
            {formatWibRange(lesson.startAt, lesson.endAt)}
          </p>
          <p className="text-sm text-muted-foreground">
            {lesson.className}
            {seatsTaken !== undefined && `, ${seatsTaken} ${seatsTaken === 1 ? "student" : "students"}`}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => onCancel(lesson)}>
          <CalendarDays aria-hidden />
          Cancel lesson
        </Button>
      </CardContent>
    </Card>
  )
}
