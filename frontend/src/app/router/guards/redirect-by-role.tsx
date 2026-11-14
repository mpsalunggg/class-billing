import { Navigate } from "react-router"
import { useAuth } from "@/features/auth"
import { ROLE_HOME, ROUTES } from "@/lib/routes"

export function RedirectByRole() {
  const { me } = useAuth()
  return <Navigate to={me ? ROLE_HOME[me.role] : ROUTES.login} replace />
}
