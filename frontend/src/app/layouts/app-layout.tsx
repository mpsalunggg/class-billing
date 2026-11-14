import { Outlet, useLocation } from "react-router"
import { AppNavbar } from "@/components/layout/app-navbar"
import { AppSidebar } from "@/components/layout/app-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { useAuth } from "@/features/auth"
import { ROLE_HOME } from "@/lib/routes"
import { findNavItem, NAV_ITEMS, ROLE_LABEL } from "./nav-items"

export function AppLayout() {
  const { me, signOut } = useAuth()
  const { pathname } = useLocation()
  if (!me) return null

  const homePath = ROLE_HOME[me.role]
  const roleLabel = ROLE_LABEL[me.role]

  return (
    <SidebarProvider>
      <AppSidebar items={NAV_ITEMS[me.role]} homePath={homePath} caption={roleLabel} />
      <SidebarInset className="min-w-0">
        <AppNavbar
          me={me}
          homePath={homePath}
          roleLabel={roleLabel}
          pageLabel={findNavItem(pathname)?.label}
          onSignOut={signOut}
        />
        <div className="w-full flex-1 px-5 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
