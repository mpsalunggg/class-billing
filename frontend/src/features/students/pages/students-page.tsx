import { Users } from "lucide-react"
import { useState } from "react"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { formatHours } from "@/lib/format"
import { notifyError } from "@/lib/notify"
import type { Student, StudentEnrollment } from "../api/students.api"
import { StudentsTable } from "../components/students-table"
import { useRenewEnrollment, useStudents } from "../hooks/use-students"

type Renewal = { student: Student; enrollment: StudentEnrollment }

export function StudentsPage() {
  const students = useStudents()
  const renew = useRenewEnrollment()
  const [renewing, setRenewing] = useState<Renewal | null>(null)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        description="Hours left are the hours on paid invoices minus finished lessons since the first payment."
      />

      {students.isPending ? (
        <TableSkeleton />
      ) : students.isError ? (
        <ErrorState error={students.error} onRetry={() => void students.refetch()} />
      ) : students.data.length === 0 ? (
        <EmptyState icon={Users} title="No students yet" />
      ) : (
        <StudentsTable students={students.data} onRenew={(student, enrollment) => setRenewing({ student, enrollment })} />
      )}

      <ConfirmDialog
        open={renewing !== null}
        onOpenChange={(open) => !open && setRenewing(null)}
        title={`Issue a renewal for ${renewing?.student.fullName}?`}
        description={
          renewing &&
          `${renewing.student.fullName} has ${formatHours(renewing.enrollment.hours.left)} left in ${renewing.enrollment.className}. This creates an unpaid invoice for one more package at today's rate.`
        }
        confirmLabel="Issue renewal"
        pending={renew.isPending}
        onConfirm={() =>
          renewing &&
          renew.mutate(renewing.enrollment.enrollmentId, { onSuccess: () => setRenewing(null), onError: notifyError })
        }
      />
    </div>
  )
}
