import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { formatMonth } from "@/lib/format"
import { queryKeys } from "@/lib/query-keys"
import { type LogbookStatus, logbooksApi } from "../api/logbooks.api"

export function useLogbooks(status?: LogbookStatus) {
  return useQuery({
    queryKey: [...queryKeys.logbooks, "list", status ?? "all"],
    queryFn: () => logbooksApi.list(status),
  })
}

export function useLogbook(id: string) {
  return useQuery({ queryKey: [...queryKeys.logbooks, "detail", id], queryFn: () => logbooksApi.get(id) })
}

export function useEarningsPreview(id: string, enabled: boolean) {
  return useQuery({
    queryKey: [...queryKeys.logbooks, "preview", id],
    queryFn: () => logbooksApi.preview(id),
    enabled,
  })
}

function useRefreshAfterReview() {
  const queryClient = useQueryClient()
  return () => {
    for (const queryKey of [queryKeys.logbooks, queryKeys.dashboard]) {
      void queryClient.invalidateQueries({ queryKey })
    }
  }
}

export function useApproveLogbook() {
  const refresh = useRefreshAfterReview()
  return useMutation({
    mutationFn: logbooksApi.approve,
    onSuccess: (logbook) => {
      toast.success(`${formatMonth(logbook.month)} logbook approved`)
      refresh()
    },
  })
}

export function useRequestChanges() {
  const refresh = useRefreshAfterReview()
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note: string }) => logbooksApi.requestChanges(id, note),
    onSuccess: (logbook) => {
      toast.success(`Sent back to ${logbook.tutor.fullName}`)
      refresh()
    },
  })
}
