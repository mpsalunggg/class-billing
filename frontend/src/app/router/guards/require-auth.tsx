import { Navigate, Outlet } from "react-router"
import { FullPageLoader } from "@/components/shared/full-page-loader"
import { useAuth } from "@/features/auth"
import { ROUTES } from "@/lib/routes"

export function RequireAuth() {
  const { status } = useAuth()

  if (status === "loading") return <FullPageLoader />
  if (status === "signed-out") return <Navigate to={ROUTES.login} replace />
  return <Outlet />
}
