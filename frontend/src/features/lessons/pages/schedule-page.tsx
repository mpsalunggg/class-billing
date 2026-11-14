import { CalendarClock, CalendarDays, Plus } from "lucide-react"
import { useMemo, useState } from "react"
import { useSearchParams } from "react-router"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { HeroBanner } from "@/components/shared/hero-banner"
import { PageHeader } from "@/components/shared/page-header"
import { ReasonDialog } from "@/components/shared/reason-dialog"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/features/auth"
import { useClasses } from "@/features/classes"
import type { Lesson } from "../api/lessons.api"
import { MonthPicker } from "../components/month-picker"
import { useCancelLesson, useLessons } from "../hooks/use-lessons"
import { formatMonth, formatWibDate, formatWibRange, formatWibTime } from "@/lib/format"
import { currentWibMonth, isMonth, wibMonthOf } from "@/lib/month"
import { NextLessonCard } from "../components/next-lesson-card"
import { ScheduleLessonDialog, type LessonRange } from "../components/schedule-lesson-dialog"
import { TutorLessonsTable } from "../components/tutor-lessons-table"

export function TutorSchedulePage() {
  const { me } = useAuth()
  const [params, setParams] = useSearchParams()
  const requested = params.get("month")
  const month = isMonth(requested) ? requested : currentWibMonth()

  // Every lesson, so the next one is known whatever month is on screen.
  const allLessons = useLessons()
  const lessons = useLessons(month)
  const classes = useClasses()
  const cancel = useCancelLesson()

  const [cancelling, setCancelling] = useState<Lesson | null>(null)
  const [scheduling, setScheduling] = useState(false)
  const [clash, setClash] = useState<{ range: LessonRange; message: string } | null>(null)

  const nextLesson = useMemo(
    () =>
      (allLessons.data ?? [])
        .filter((lesson) => lesson.status === "scheduled" && !lesson.hasEnded)
        .sort((a, b) => a.startAt.localeCompare(b.startAt))[0],
    [allLessons.data],
  )

  const nextClass = nextLesson ? classes.data?.find((klass) => klass.id === nextLesson.classId) : undefined

  /** Says which lesson the new one would clash with, in the tutor's own words. */
  const describeClash = (range: LessonRange) => {
    const other = (allLessons.data ?? []).find(
      (lesson) =>
        lesson.status === "scheduled" &&
        lesson.id !== nextLesson?.id &&
        lesson.startAt < range.endAt &&
        range.startAt < lesson.endAt,
    )
    const message = other
      ? `You already teach ${formatWibTime(other.startAt)}–${formatWibTime(other.endAt)} on ${formatWibDate(other.startAt)}. Pick a start time from ${formatWibTime(other.endAt)}.`
      : "You already teach at this time."
    setClash({ range, message })
  }

  const thisMonth = currentWibMonth()
  const lessonsThisMonth = (allLessons.data ?? []).filter(
    (lesson) => lesson.status === "scheduled" && wibMonthOf(lesson.startAt) === thisMonth,
  ).length

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <HeroBanner
          className={nextLesson ? "xl:col-span-2" : "xl:col-span-3"}
          title={`Hi, ${me?.fullName.split(" ")[0] ?? "there"}`}
          description="Your lessons and what's coming up. Times are in WIB (UTC+7)."
          stats={[
            {
              icon: CalendarClock,
              tone: "gold",
              label: "Next lesson",
              value: nextLesson ? `${formatWibDate(nextLesson.startAt)}, ${formatWibTime(nextLesson.startAt)}` : "Nothing scheduled",
            },
            { icon: CalendarDays, tone: "success", label: `Lessons in ${formatMonth(thisMonth)}`, value: String(lessonsThisMonth) },
          ]}
        />
        {nextLesson && <NextLessonCard lesson={nextLesson} seatsTaken={nextClass?.seatsTaken} onCancel={setCancelling} />}
      </div>

      <PageHeader
        title="Lessons"
        description={formatMonth(month)}
        actions={
          <>
            <MonthPicker month={month} onChange={(next) => setParams({ month: next }, { replace: true })} />
            <Button onClick={() => setScheduling(true)}>
              <Plus aria-hidden />
              Schedule lesson
            </Button>
          </>
        }
      />

      {allLessons.isError ? (
        <ErrorState error={allLessons.error} onRetry={() => void allLessons.refetch()} />
      ) : (
        <>

          {lessons.isPending ? (
            <TableSkeleton rows={6} />
          ) : lessons.isError ? (
            <ErrorState error={lessons.error} onRetry={() => void lessons.refetch()} />
          ) : lessons.data.length === 0 ? (
            <EmptyState
              illustration="empty"
              title={`No lessons in ${formatMonth(month)}`}
              description="Schedule a lesson and it shows up here."
            />
          ) : (
            <TutorLessonsTable lessons={lessons.data} onCancel={setCancelling} />
          )}
        </>
      )}

      <ScheduleLessonDialog
        open={scheduling}
        onOpenChange={(open) => {
          setScheduling(open)
          if (!open) setClash(null)
        }}
        onClash={describeClash}
        clashMessage={clash?.message ?? null}
      />

      <ReasonDialog
        open={cancelling !== null}
        onOpenChange={(open) => !open && setCancelling(null)}
        title="Cancel this lesson?"
        description={
          cancelling &&
          `${cancelling.className}, ${formatWibDate(cancelling.startAt)} ${formatWibRange(cancelling.startAt, cancelling.endAt)}. Students aren't charged hours for a cancelled lesson, it needs no logbook entry, and you don't earn for it.`
        }
        label="Reason"
        placeholder="Shown to students and the admin"
        submitLabel="Cancel lesson"
        onSubmit={(reason) => cancel.mutateAsync({ id: cancelling?.id ?? "", reason })}
      />
    </div>
  )
}
