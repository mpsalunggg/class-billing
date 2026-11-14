import { apiClient } from "@/lib/api-client"

export type LogbookStatus = "draft" | "submitted" | "changes_requested" | "approved"

export interface LessonRef {
  id: string
  startAt: string
  endAt: string
  hours: number
}

export interface LogbookSummary {
  id: string
  class: { id: string; name: string }
  month: string
  status: LogbookStatus
  entryCount: number
  reviewNote?: string | null
}

export interface LogbookEntry {
  lesson: LessonRef
  topic: string
  activities: string
  tutorObservation: string
  futureRecommendation: string
}

export interface Logbook {
  id: string
  class: { id: string; name: string }
  tutor: { id: string; fullName: string }
  month: string
  status: LogbookStatus
  entries: LogbookEntry[]
  reviewNote?: string | null
  lessonsWithoutEntry?: LessonRef[]
}

export interface EarningsPreview {
  tutor: { id: string; fullName: string }
  lessons: number
  hours: number
  tutorRate: number
  total: number
  alreadyEarned: number
}

export const logbooksApi = {
  list: (status?: LogbookStatus) => apiClient.get<LogbookSummary[]>(status ? `/logbooks?status=${status}` : "/logbooks"),
  get: (id: string) => apiClient.get<Logbook>(`/logbooks/${id}`),
  preview: (id: string) => apiClient.get<EarningsPreview>(`/logbooks/${id}/preview`),
  approve: (id: string) => apiClient.post<Logbook>(`/logbooks/${id}/approve`),
  requestChanges: (id: string, note: string) => apiClient.post<Logbook>(`/logbooks/${id}/request-changes`, { note }),
}
