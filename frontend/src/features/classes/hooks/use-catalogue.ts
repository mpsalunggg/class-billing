import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { queryKeys } from "@/lib/query-keys"
import { classesApi } from "../api/classes.api"

export function useCatalogue() {
  return useQuery({ queryKey: [...queryKeys.classes, "catalogue"], queryFn: classesApi.catalogue })
}

export function useEnroll() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: classesApi.enroll,
    onSuccess: ({ invoice }) => toast.success(`Seat reserved. ${invoice.number} is waiting for payment.`),
    // A failed attempt (class full) also means the seat counts shown are stale.
    onSettled: () => {
      for (const queryKey of [queryKeys.classes, queryKeys.enrollments, queryKeys.invoices]) {
        void queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}
