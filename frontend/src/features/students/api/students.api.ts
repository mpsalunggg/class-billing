import { apiClient } from "@/lib/api-client"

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

export interface RenewalInvoice {
  id: string
  number: string
  amount: number
}

export const studentsApi = {
  list: () => apiClient.get<Student[]>("/students"),
  renew: (enrollmentId: string) => apiClient.post<RenewalInvoice>(`/enrollments/${enrollmentId}/renew`),
}
