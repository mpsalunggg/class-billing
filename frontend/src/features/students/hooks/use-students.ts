import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { formatIdr } from "@/lib/format"
import { queryKeys } from "@/lib/query-keys"
import { studentsApi } from "../api/students.api"

export function useStudents(page: number) {
  return useQuery({
    queryKey: [...queryKeys.students, page],
    queryFn: () => studentsApi.list(page),
    placeholderData: keepPreviousData,
  })
}

export function useMyEnrollments() {
  return useQuery({ queryKey: queryKeys.enrollments, queryFn: studentsApi.mine })
}

export function useRenewEnrollment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: studentsApi.renew,
    onSuccess: (invoice) => {
      toast.success(`Renewal ${invoice.number} issued for ${formatIdr(invoice.amount)}`)
      for (const queryKey of [queryKeys.students, queryKeys.invoices, queryKeys.dashboard]) {
        void queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}
