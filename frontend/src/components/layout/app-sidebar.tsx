import type { LucideIcon } from "lucide-react"
import { NavLink, useLocation } from "react-router"
import { BrandLogo } from "@/components/shared/brand-logo"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export interface SidebarItem {
  label: string
  to: string
  icon: LucideIcon
}

export interface AppSidebarProps {
  items: SidebarItem[]
  /** The role's home path; matched exactly so it isn't active on every page. */
  homePath: string
  caption?: string
}

function isActive(pathname: string, to: string, homePath: string) {
  const path = pathname.replace(/\/$/, "")
  return to === homePath ? path === to : path === to || path.startsWith(`${to}/`)
}

export function AppSidebar({ items, homePath, caption }: AppSidebarProps) {
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <Sidebar>
      <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-5">
        <BrandLogo caption={caption} tone="dark" logoClassName="h-8" />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3 pt-4">
          <SidebarGroupLabel className="text-xs font-medium text-sidebar-foreground/70">Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {items.map(({ label, to, icon: Icon }) => (
                <SidebarMenuItem key={to}>
                  <SidebarMenuButton
                    isActive={isActive(pathname, to, homePath)}
                    render={<NavLink to={to} end={to === homePath} onClick={() => isMobile && setOpenMobile(false)} />}
                    className="relative h-10 gap-3 rounded-lg pl-4 text-[0.9375rem] text-sidebar-foreground hover:text-sidebar-accent-foreground data-active:font-semibold data-active:before:absolute data-active:before:inset-y-2.5 data-active:before:left-0 data-active:before:w-[3px] data-active:before:rounded-full data-active:before:bg-sidebar-primary [&_svg]:size-[1.125rem]"
                  >
                    <Icon aria-hidden />
                    <span>{label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-5">
        <p className="text-xs text-sidebar-foreground/60">PT. Generasi Bintang Cemerlang</p>
      </SidebarFooter>
    </Sidebar>
  )
}
