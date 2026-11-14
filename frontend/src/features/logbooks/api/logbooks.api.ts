import { apiClient, withQuery } from "@/lib/api-client"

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

export interface LogbookEntryInput {
  topic: string
  activities: string
  tutorObservation: string
  futureRecommendation: string
}

export interface EarningsPreview {
  tutor: { id: string; fullName: string }
  lessons: number
  hours: number
  tutorRate: number
  total: number
  alreadyEarned: number
}

export interface LogbookListParams {
  page?: number
  pageSize?: number
  status?: LogbookStatus
}

/** Pickers and the student's class page need every logbook at once: the API's largest page. */
export const ALL_LOGBOOKS: LogbookListParams = { pageSize: 100 }

export const logbooksApi = {
  list: (params: LogbookListParams) => apiClient.getPage<LogbookSummary>(withQuery("/logbooks", { ...params })),
  get: (id: string) => apiClient.get<Logbook>(`/logbooks/${id}`),
  open: (classId: string, month: string) => apiClient.post<Logbook>("/logbooks", { classId, month }),
  saveEntry: (logbookId: string, lessonId: string, entry: LogbookEntryInput) =>
    apiClient.put<LogbookEntry>(`/logbooks/${logbookId}/entries/${lessonId}`, entry),
  deleteEntry: (logbookId: string, lessonId: string) =>
    apiClient.delete<null>(`/logbooks/${logbookId}/entries/${lessonId}`),
  submit: (id: string) => apiClient.post<Logbook>(`/logbooks/${id}/submit`),
  preview: (id: string) => apiClient.get<EarningsPreview>(`/logbooks/${id}/preview`),
  approve: (id: string) => apiClient.post<Logbook>(`/logbooks/${id}/approve`),
  requestChanges: (id: string, note: string) => apiClient.post<Logbook>(`/logbooks/${id}/request-changes`, { note }),
}
