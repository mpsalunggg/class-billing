import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { queryKeys } from "@/lib/query-keys"
import { lessonsApi } from "../api/lessons.api"

export function useLessons(month: string) {
  return useQuery({
    queryKey: [...queryKeys.lessons, month],
    queryFn: () => lessonsApi.list(month),
    placeholderData: keepPreviousData,
  })
}

export function useCancelLesson() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => lessonsApi.cancel(id, reason),
    onSuccess: () => {
      toast.success("Lesson cancelled")
      for (const queryKey of [queryKeys.lessons, queryKeys.dashboard, queryKeys.students]) {
        void queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}
