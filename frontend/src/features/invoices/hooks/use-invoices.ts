import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { queryKeys } from "@/lib/query-keys"
import { type InvoiceStatus, invoicesApi } from "../api/invoices.api"

export function useInvoices(status?: InvoiceStatus) {
  return useQuery({
    queryKey: [...queryKeys.invoices, status ?? "all"],
    queryFn: () => invoicesApi.list(status),
  })
}

// Payments change access, hours and margin, so everything that shows them refreshes.
function useRefreshAfterPayment() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      [queryKeys.invoices, queryKeys.students, queryKeys.classes, queryKeys.dashboard].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    )
}

export function useMarkPaid() {
  const refresh = useRefreshAfterPayment()
  return useMutation({
    mutationFn: invoicesApi.markPaid,
    onSuccess: (invoice) => {
      toast.success(`${invoice.number} marked paid`)
      void refresh()
    },
  })
}

export function useVoidInvoice() {
  const refresh = useRefreshAfterPayment()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => invoicesApi.void(id, reason),
    onSuccess: (invoice) => {
      toast.success(`${invoice.number} voided`)
      void refresh()
    },
  })
}
