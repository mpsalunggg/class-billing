import { useQuery } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"
import { classesApi } from "../api/classes.api"

export function useClasses() {
  return useQuery({ queryKey: queryKeys.classes, queryFn: classesApi.list })
}

export function useTutors() {
  return useQuery({ queryKey: queryKeys.tutors, queryFn: classesApi.tutors, staleTime: 5 * 60_000 })
}
