import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { queryKeys } from "@/lib/query-keys"
import { lessonsApi, type ScheduleLessonInput } from "../api/lessons.api"

/** Lessons of a month, or every lesson when no month is given. */
export function useLessons(month?: string) {
  return useQuery({
    queryKey: [...queryKeys.lessons, month ?? "all"],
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

export function useScheduleLesson() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ScheduleLessonInput) => lessonsApi.schedule(input),
    onSuccess: () => {
      toast.success("Lesson scheduled")
      for (const queryKey of [queryKeys.lessons, queryKeys.classes]) {
        void queryClient.invalidateQueries({ queryKey })
      }
    },
  })
}
