import { CalendarDays } from "lucide-react"
import { useState } from "react"
import { useSearchParams } from "react-router"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { ReasonDialog } from "@/components/shared/reason-dialog"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { formatMonth, formatWibDate, formatWibRange } from "@/lib/format"
import { currentWibMonth, isMonth } from "@/lib/month"
import type { Lesson } from "../api/lessons.api"
import { LessonsTable } from "../components/lessons-table"
import { MonthPicker } from "../components/month-picker"
import { useCancelLesson, useLessons } from "../hooks/use-lessons"

export function AllLessonsPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get("month")
  const month = isMonth(requested) ? requested : currentWibMonth()

  const lessons = useLessons(month)
  const cancel = useCancelLesson()
  const [cancelling, setCancelling] = useState<Lesson | null>(null)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Schedules"
        description="All lessons across classes. Times are WIB (UTC+7)."
        actions={<MonthPicker month={month} onChange={(next) => setParams({ month: next }, { replace: true })} />}
      />

      {lessons.isPending ? (
        <TableSkeleton rows={6} />
      ) : lessons.isError ? (
        <ErrorState error={lessons.error} onRetry={() => void lessons.refetch()} />
      ) : lessons.data.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={`No lessons in ${formatMonth(month)}`}
          description="Tutors schedule lessons for their classes; they show up here."
        />
      ) : (
        <LessonsTable lessons={lessons.data} onCancel={setCancelling} />
      )}

      <ReasonDialog
        open={cancelling !== null}
        onOpenChange={(open) => !open && setCancelling(null)}
        title="Cancel this lesson?"
        description={
          cancelling &&
          `${cancelling.className}, ${formatWibDate(cancelling.startAt)} ${formatWibRange(cancelling.startAt, cancelling.endAt)}. Students aren't charged hours for a cancelled lesson, it needs no logbook entry, and the tutor isn't paid for it.`
        }
        label="Reason"
        placeholder="Shown to students and the tutor"
        submitLabel="Cancel lesson"
        onSubmit={(reason) => cancel.mutateAsync({ id: cancelling?.id ?? "", reason })}
      />
    </div>
  )
}
