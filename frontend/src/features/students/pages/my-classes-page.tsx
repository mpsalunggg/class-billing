import { LayoutGrid } from "lucide-react"
import { Link } from "react-router"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Button } from "@/components/ui/button"
import { useLessons } from "@/features/lessons"
import { ALL_LOGBOOKS, useLogbooks } from "@/features/logbooks"
import { ROUTES } from "@/lib/routes"
import { EnrollmentPanel } from "../components/enrollment-panel"
import { useMyEnrollments } from "../hooks/use-students"

const UPCOMING_SHOWN = 5

// Lessons and logbooks only come back for classes the student has paid for and
// still has hours in, so the lists are simply empty otherwise.
export function MyClassesPage() {
  const enrollments = useMyEnrollments()
  const lessons = useLessons()
  const logbooks = useLogbooks(ALL_LOGBOOKS)

  return (
    <div className="space-y-6">
      <PageHeader title="My class" description="Your hours, upcoming lessons and approved logbooks. Times are in WIB." />

      {enrollments.isPending ? (
        <TableSkeleton rows={4} />
      ) : enrollments.isError ? (
        <ErrorState error={enrollments.error} onRetry={() => void enrollments.refetch()} />
      ) : enrollments.data.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="You're not in a class yet"
          description="Pick a class with open seats. Enrolling reserves your seat and gives you an invoice for one package."
          action={<Button render={<Link to={ROUTES.student.catalogue} />}>Find a class</Button>}
        />
      ) : (
        <div className="space-y-6">
          {enrollments.data.map((enrollment) => (
            <EnrollmentPanel
              key={enrollment.enrollmentId}
              enrollment={enrollment}
              upcoming={(lessons.data ?? [])
                .filter((lesson) => lesson.classId === enrollment.class.id && !lesson.hasEnded)
                .slice(0, UPCOMING_SHOWN)}
              logbooks={(logbooks.data?.items ?? []).filter((logbook) => logbook.class.id === enrollment.class.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
