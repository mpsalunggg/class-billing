import { apiClient, withQuery } from "@/lib/api-client"

export interface Hours {
  bought: number
  used: number
  left: number
}

export interface StudentEnrollment {
  enrollmentId: string
  classId: string
  className: string
  status: "pending" | "active" | "cancelled"
  hours: Hours
}

export interface Student {
  id: string
  fullName: string
  email: string
  enrollments: StudentEnrollment[]
}

export interface MyEnrollment {
  enrollmentId: string
  status: "pending" | "active"
  class: { id: string; name: string; tutorName: string }
  hours: Hours
  /** The first package while pending, or a renewal. */
  openInvoice: { id: string; number: string; hours: number; amount: number; issuedAt: string } | null
  /** Set when the lessons scheduled ahead use up the hours left. */
  estimate: { lessonsLeft: number; runsOutOn: string | null } | null
}

export interface RenewalInvoice {
  id: string
  number: string
  amount: number
}

export const studentsApi = {
  list: (page: number) => apiClient.getPage<Student>(withQuery("/students", { page })),
  mine: () => apiClient.get<MyEnrollment[]>("/enrollments/mine"),
  renew: (enrollmentId: string) => apiClient.post<RenewalInvoice>(`/enrollments/${enrollmentId}/renew`),
}
