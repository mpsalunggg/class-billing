import { CalendarClock, Hourglass, LayoutGrid, Receipt } from "lucide-react"
import { Link } from "react-router"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { HeroBanner } from "@/components/shared/hero-banner"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/features/auth"
import { useLessons } from "@/features/lessons"
import { ALL_LOGBOOKS, useLogbooks } from "@/features/logbooks"
import { formatHours, formatWibDate, formatWibTime } from "@/lib/format"
import { ROUTES } from "@/lib/routes"
import type { MyEnrollment } from "../api/students.api"
import { EnrollmentPanel } from "../components/enrollment-panel"
import { useMyEnrollments } from "../hooks/use-students"

const UPCOMING_SHOWN = 5

// Lessons and logbooks only come back for classes the student has paid for and
// still has hours in, so the lists are simply empty otherwise.
export function MyClassesPage() {
  const { me } = useAuth()
  const enrollments = useMyEnrollments()
  const lessons = useLessons()
  const logbooks = useLogbooks(ALL_LOGBOOKS)

  const upcoming = (lessons.data ?? []).filter((lesson) => !lesson.hasEnded && lesson.status === "scheduled")
  const mine = enrollments.data ?? []
  const hoursLeft = mine.filter((e) => e.status === "active").reduce((total, e) => total + e.hours.left, 0)

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-3">
        <HeroBanner
          className="xl:col-span-2"
          title={`Hi, ${me?.fullName.split(" ")[0] ?? "there"}`}
          description="Your hours, upcoming lessons and approved logbooks. Times are in WIB."
          stats={[
            { icon: Hourglass, tone: hoursLeft > 0 ? "gold" : "destructive", label: "Hours left", value: formatHours(hoursLeft) },
            {
              icon: CalendarClock,
              tone: "success",
              label: "Next lesson",
              value: upcoming[0] ? `${formatWibDate(upcoming[0].startAt)}, ${formatWibTime(upcoming[0].startAt)}` : "Nothing scheduled",
            },
          ]}
        />
        <SideCard enrollments={mine} />
      </div>

      {enrollments.isPending ? (
        <TableSkeleton rows={4} />
      ) : enrollments.isError ? (
        <ErrorState error={enrollments.error} onRetry={() => void enrollments.refetch()} />
      ) : mine.length === 0 ? (
        <EmptyState
          illustration="empty"
          title="You're not in a class yet"
          description="Pick a class with open seats. Enrolling reserves your seat and gives you an invoice for one package."
          action={<Button render={<Link to={ROUTES.student.catalogue} />}>Find a class</Button>}
        />
      ) : (
        <div className="space-y-6">
          {mine.map((enrollment) => (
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

function SideCard({ enrollments }: { enrollments: MyEnrollment[] }) {
  const unpaid = enrollments.filter((enrollment) => enrollment.openInvoice).length

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-lg font-semibold">Want another class?</CardTitle>
        <CardDescription>Browse groups with open seats and reserve one.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button className="w-full" render={<Link to={ROUTES.student.catalogue} />}>
          <LayoutGrid aria-hidden />
          Find a class
        </Button>
        <Link
          to={ROUTES.student.invoices}
          className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/60"
        >
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Receipt className="size-4" aria-hidden />
            Unpaid invoices
          </span>
          <span className="text-2xl font-semibold tabular-nums">{unpaid}</span>
        </Link>
      </CardContent>
    </Card>
  )
}
