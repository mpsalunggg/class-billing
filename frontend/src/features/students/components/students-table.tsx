import { HoursRemaining } from "@/components/shared/hours-remaining"
import { IconTile } from "@/components/shared/icon-tile"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours } from "@/lib/format"
import { toneFor } from "@/lib/tone"
import type { Student, StudentEnrollment } from "../api/students.api"

interface StudentsTableProps {
  students: Student[]
  onRenew: (student: Student, enrollment: StudentEnrollment) => void
}

export function StudentsTable({ students, onRenew }: StudentsTableProps) {
  return (
    <Card className="gap-0 py-0">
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
    </Card>
  )
}

function StudentCell({ student }: { student: Student }) {
  return (
    <TableCell className="pl-4">
      <div className="flex items-center gap-3">
        <IconTile label={student.fullName} tone={toneFor(student.fullName)} className="size-9 text-sm" />
        <div>
          <p className="font-medium">{student.fullName}</p>
          <p className="text-xs text-muted-foreground">{student.email}</p>
        </div>
      </div>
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
