import { useQuery } from "@tanstack/react-query"
import { queryKeys } from "@/lib/query-keys"
import { dashboardApi } from "../api/dashboard.api"

export function useDashboard() {
  return useQuery({ queryKey: queryKeys.dashboard, queryFn: dashboardApi.get })
}
