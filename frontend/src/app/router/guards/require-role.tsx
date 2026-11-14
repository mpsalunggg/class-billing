import { Navigate, Outlet } from "react-router"
import { useAuth } from "@/features/auth"
import type { Role } from "@/types/api"
import { ROLE_HOME } from "@/lib/routes"

// Used inside RequireAuth, so `me` is loaded. A wrong role goes to its own home.
export function RequireRole({ role }: { role: Role }) {
  const { me } = useAuth()

  if (!me) return null
  if (me.role !== role) return <Navigate to={ROLE_HOME[me.role]} replace />
  return <Outlet />
}
