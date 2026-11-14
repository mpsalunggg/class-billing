import type { LucideIcon } from "lucide-react"
import { NavLink } from "react-router"
import { BrandLogo } from "@/components/shared/brand-logo"
import { cn } from "@/lib/utils"
import type { Me } from "@/types/api"
import { UserMenu } from "./user-menu"

export interface SidebarItem {
  label: string
  to: string
  icon: LucideIcon
}

export interface AppSidebarProps {
  me: Me
  items: SidebarItem[]
  /** The role's home path; matched exactly so it isn't active on every page. */
  homePath: string
  caption?: string
  onSignOut: () => void
  /** Closes the mobile sheet after a link is followed. */
  onNavigate?: () => void
}

export function AppSidebar({ me, items, homePath, caption, onSignOut, onNavigate }: AppSidebarProps) {
  return (
    <div className="flex h-full flex-col gap-8 p-4">
      <BrandLogo caption={caption} className="px-1 pt-1" />

      <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5">
        {items.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === homePath}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "relative flex items-center gap-3 rounded-md py-2 pr-3 pl-4 text-sm font-medium transition-colors",
                "focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:outline-none",
                isActive
                  ? "bg-sidebar-accent text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-sidebar-primary"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-white",
              )
            }
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </NavLink>
        ))}
      </nav>

      <UserMenu me={me} onSignOut={onSignOut} />
    </div>
  )
}
