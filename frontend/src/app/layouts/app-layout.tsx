import { Outlet } from "react-router"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { AppTopbar } from "@/components/layout/app-topbar"
import { useAuth } from "@/features/auth"
import { ROLE_HOME } from "../router/routes"
import { NAV_ITEMS, ROLE_LABEL } from "./nav-items"

export function AppLayout() {
  const { me, signOut } = useAuth()
  if (!me) return null

  const sidebar = {
    me,
    items: NAV_ITEMS[me.role],
    homePath: ROLE_HOME[me.role],
    caption: ROLE_LABEL[me.role],
    onSignOut: signOut,
  }

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="hidden bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:block lg:h-svh">
        <AppSidebar {...sidebar} />
      </aside>
      <AppTopbar {...sidebar} />
      <main className="w-full max-w-[72rem] px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <Outlet />
      </main>
    </div>
  )
}
