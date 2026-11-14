import { apiClient, withQuery } from "@/lib/api-client"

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

/** A student's own invoice: no `student`, it's always them. */
export type MyInvoice = Omit<Invoice, "student">

export interface InvoiceListParams {
  page: number
  status?: InvoiceStatus
}

export const invoicesApi = {
  list: (params: InvoiceListParams) => apiClient.getPage<Invoice>(withQuery("/invoices", { ...params })),
  mine: (page: number) => apiClient.getPage<MyInvoice>(withQuery("/invoices/mine", { page })),
  markPaid: (id: string) => apiClient.post<Invoice>(`/invoices/${id}/mark-paid`),
  void: (id: string, reason: string) => apiClient.post<Invoice>(`/invoices/${id}/void`, { reason }),
}
