import { HoursRemaining } from "@/components/shared/hours-remaining"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours } from "@/lib/format"
import type { Student, StudentEnrollment } from "../api/students.api"

interface StudentsTableProps {
  students: Student[]
  onRenew: (student: Student, enrollment: StudentEnrollment) => void
}

export function StudentsTable({ students, onRenew }: StudentsTableProps) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Student</TableHead>
            <TableHead>Class</TableHead>
            <TableHead>Enrollment</TableHead>
            <TableHead className="text-right">Bought</TableHead>
            <TableHead className="text-right">Used</TableHead>
            <TableHead className="w-48">Left</TableHead>
            <TableHead className="pr-4 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.flatMap((student) =>
            student.enrollments.length === 0
              ? [<NotEnrolledRow key={student.id} student={student} />]
              : student.enrollments.map((enrollment) => (
                  <TableRow key={enrollment.enrollmentId}>
                    <StudentCell student={student} />
                    <TableCell>{enrollment.className}</TableCell>
                    <TableCell>
                      <StatusBadge status={enrollment.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{formatHours(enrollment.hours.bought)}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatHours(enrollment.hours.used)}</TableCell>
                    <TableCell>
                      {enrollment.status === "active" ? (
                        <HoursRemaining left={enrollment.hours.left} bought={enrollment.hours.bought} />
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          {enrollment.status === "pending" ? "Starts after payment" : "–"}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      {enrollment.status === "active" && (
                        <Button variant="outline" size="sm" onClick={() => onRenew(student, enrollment)}>
                          Issue renewal
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                )),
          )}
        </TableBody>
      </Table>
    </div>
  )
}

function StudentCell({ student }: { student: Student }) {
  return (
    <TableCell className="pl-4">
      <p className="font-medium">{student.fullName}</p>
      <p className="text-xs text-muted-foreground">{student.email}</p>
    </TableCell>
  )
}

function NotEnrolledRow({ student }: { student: Student }) {
  return (
    <TableRow className="text-muted-foreground">
      <StudentCell student={student} />
      <TableCell colSpan={6}>Not enrolled in a class</TableCell>
    </TableRow>
  )
}
