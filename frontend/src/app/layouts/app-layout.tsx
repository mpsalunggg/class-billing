import { Outlet, useLocation } from "react-router"
import { AppNavbar } from "@/components/layout/app-navbar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { useAuth } from "@/features/auth"
import { ROLE_HOME } from "../router/routes"
import { findNavItem, NAV_ITEMS, ROLE_LABEL } from "./nav-items"

export function AppLayout() {
  const { me, signOut } = useAuth()
  const { pathname } = useLocation()
  if (!me) return null

  const items = NAV_ITEMS[me.role]
  const homePath = ROLE_HOME[me.role]
  const roleLabel = ROLE_LABEL[me.role]

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="hidden bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:block lg:h-svh">
        <AppSidebar items={items} homePath={homePath} caption={roleLabel} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <AppNavbar
          me={me}
          items={items}
          homePath={homePath}
          roleLabel={roleLabel}
          pageLabel={findNavItem(pathname)?.label}
          onSignOut={signOut}
        />
        <main className="w-full flex-1 px-5 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
