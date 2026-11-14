import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { queryKeys } from "@/lib/query-keys"
import { type ClassInput, classesApi } from "../api/classes.api"

/** Creates a class, or updates it when `classId` is given. */
export function useSaveClass(classId?: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ClassInput) => (classId ? classesApi.update(classId, input) : classesApi.create(input)),
    onSuccess: () => {
      toast.success(classId ? "Class saved" : "Class created")
      void queryClient.invalidateQueries({ queryKey: queryKeys.classes })
      void queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })
}
