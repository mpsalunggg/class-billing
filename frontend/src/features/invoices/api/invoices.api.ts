import { apiClient } from "@/lib/api-client"

export type InvoiceStatus = "unpaid" | "paid" | "void"

interface Ref {
  id: string
  fullName: string
}

export interface Invoice {
  id: string
  number: string
  student: Ref
  class: { id: string; name: string }
  hours: number
  rate: number
  amount: number
  status: InvoiceStatus
  issuedAt: string
  paidAt: string | null
  paidBy: Ref | null
  voidReason: string | null
}

export const invoicesApi = {
  list: (status?: InvoiceStatus) => apiClient.get<Invoice[]>(status ? `/invoices?status=${status}` : "/invoices"),
  markPaid: (id: string) => apiClient.post<Invoice>(`/invoices/${id}/mark-paid`),
  void: (id: string, reason: string) => apiClient.post<Invoice>(`/invoices/${id}/void`, { reason }),
}
