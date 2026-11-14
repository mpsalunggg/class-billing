// Root query keys shared across features, so one feature can refresh another's
// data (marking an invoice paid also changes the students list and dashboard)
// without importing it.
export const queryKeys = {
  dashboard: ["dashboard"],
  classes: ["classes"],
  tutors: ["tutors"],
  students: ["students"],
  invoices: ["invoices"],
  lessons: ["lessons"],
  logbooks: ["logbooks"],
  earnings: ["earnings"],
  enrollments: ["enrollments"],
} as const
