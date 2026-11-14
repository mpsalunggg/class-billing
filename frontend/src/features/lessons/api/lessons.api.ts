import { apiClient } from "@/lib/api-client"

export interface Lesson {
  id: string
  classId: string
  className: string
  tutor: { id: string; fullName: string }
  startAt: string
  endAt: string
  hours: number
  status: "scheduled" | "cancelled"
  cancelReason: string | null
  hasEnded: boolean
  hasEntry?: boolean
}

export const lessonsApi = {
  list: (month: string) => apiClient.get<Lesson[]>(`/lessons?month=${month}`),
  cancel: (id: string, reason: string) => apiClient.post<Lesson>(`/lessons/${id}/cancel`, { reason }),
}
