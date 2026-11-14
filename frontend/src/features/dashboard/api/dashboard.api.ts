import { apiClient } from "@/lib/api-client"

export interface DashboardStats {
  unpaidInvoices: { count: number; amount: number; oldestDays: number }
  students: { active: number; pending: number; seats: number }
  lessonsThisMonth: { done: number; total: number; hoursTaught: number }
  marginToDate: number
}

export type AttentionItem =
  | { type: "logbook_submitted"; logbookId: string; className: string; tutorName: string; month: string }
  | { type: "invoice_unpaid"; invoiceId: string; number: string; studentName: string; amount: number; issuedAt: string }
  | { type: "hours_low"; enrollmentId: string; studentName: string; hoursLeft: number; runsOutOn: string | null }

export interface ClassProfit {
  classId: string
  name: string
  tutorName: string
  paidIn: number
  tutorEarned: number
  margin: number
}

export interface Dashboard {
  month: string
  stats: DashboardStats
  attention: AttentionItem[]
  classes: ClassProfit[]
}

export const dashboardApi = {
  get: () => apiClient.get<Dashboard>("/dashboard"),
}
