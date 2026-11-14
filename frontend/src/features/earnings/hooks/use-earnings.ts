import { useQuery } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"
import { earningsApi } from "../api/earnings.api"

export function useEarnings() {
  return useQuery({ queryKey: queryKeys.earnings, queryFn: earningsApi.list })
}
