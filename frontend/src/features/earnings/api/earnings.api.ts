import { apiClient } from "@/lib/api-client"

export type LogbookStatus = "draft" | "submitted" | "changes_requested" | "approved"

export interface EarningsLesson {
  lessonId: string
  className: string
  startAt: string
  endAt: string
  hours: number
  logbook: { id: string; month: string; status: LogbookStatus }
  rate: number
  amount: number
}

export interface Earnings {
  tutorRate: number
  summary: { earnedToDate: number; waitingForApproval: number }
  lessons: EarningsLesson[]
}

export const earningsApi = {
  list: () => apiClient.get<Earnings>("/earnings"),
}
