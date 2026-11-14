import { Navigate, Outlet } from "react-router"
import { FullPageLoader } from "@/components/shared/full-page-loader"
import { useAuth } from "@/features/auth"
import { ROLE_HOME } from "@/lib/routes"

export function RequireGuest() {
  const { status, me } = useAuth()

  if (status === "loading") return <FullPageLoader />
  if (me) return <Navigate to={ROLE_HOME[me.role]} replace />
  return <Outlet />
}
