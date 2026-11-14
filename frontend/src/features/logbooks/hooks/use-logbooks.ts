import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { formatMonth } from "@/lib/format"
import { queryKeys } from "@/lib/query-keys"
import { type LogbookEntryInput, type LogbookListParams, logbooksApi } from "../api/logbooks.api"

export function useLogbooks(params: LogbookListParams) {
  return useQuery({
    queryKey: [...queryKeys.logbooks, "list", params],
    queryFn: () => logbooksApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useLogbook(id: string) {
  return useQuery({
    queryKey: [...queryKeys.logbooks, "detail", id],
    queryFn: () => logbooksApi.get(id),
    enabled: id !== "",
  })
}

export function useEarningsPreview(id: string, enabled: boolean) {
  return useQuery({
    queryKey: [...queryKeys.logbooks, "preview", id],
    queryFn: () => logbooksApi.preview(id),
    enabled,
  })
}

/** Anything a tutor does to a logbook also changes the lessons and the earnings. */
function useRefreshTutorData() {
  const queryClient = useQueryClient()
  return () => {
    for (const queryKey of [queryKeys.logbooks, queryKeys.lessons, queryKeys.earnings]) {
      void queryClient.invalidateQueries({ queryKey })
    }
  }
}

export function useOpenLogbook() {
  const refresh = useRefreshTutorData()
  return useMutation({
    mutationFn: ({ classId, month }: { classId: string; month: string }) => logbooksApi.open(classId, month),
    onSuccess: (logbook) => {
      toast.success(`${formatMonth(logbook.month)} logbook opened`)
      refresh()
    },
  })
}

export function useSaveEntry() {
  const refresh = useRefreshTutorData()
  return useMutation({
    mutationFn: ({ logbookId, lessonId, entry }: { logbookId: string; lessonId: string; entry: LogbookEntryInput }) =>
      logbooksApi.saveEntry(logbookId, lessonId, entry),
    onSuccess: () => {
      toast.success("Entry saved")
      refresh()
    },
  })
}

export function useDeleteEntry() {
  const refresh = useRefreshTutorData()
  return useMutation({
    mutationFn: ({ logbookId, lessonId }: { logbookId: string; lessonId: string }) =>
      logbooksApi.deleteEntry(logbookId, lessonId),
    onSuccess: () => {
      toast.success("Entry deleted")
      refresh()
    },
  })
}

export function useSubmitLogbook() {
  const refresh = useRefreshTutorData()
  return useMutation({
    mutationFn: (id: string) => logbooksApi.submit(id),
    onSuccess: (logbook) => {
      toast.success(`${formatMonth(logbook.month)} logbook sent for review`)
      refresh()
    },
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
