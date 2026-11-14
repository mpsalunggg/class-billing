import { CalendarDays } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"
import { BrandLogo } from "@/components/shared/brand-logo"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { formatWibDate } from "@/lib/format"
import type { Me } from "@/types/api"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"

interface AppNavbarProps {
  me: Me
  homePath: string
  roleLabel: string
  pageLabel?: string
  onSignOut: () => void
}

export function AppNavbar({ me, homePath, roleLabel, pageLabel, onSignOut }: AppNavbarProps) {
  const [today] = useState(() => formatWibDate(new Date().toISOString()))

  return (
    <>
      {/* Desktop: light bar above the content. */}
      <header className="sticky top-0 z-30 hidden h-16 items-center justify-between gap-4 border-b bg-background/85 px-6 backdrop-blur supports-backdrop-filter:bg-background/70 md:flex lg:px-8">
        <div className="flex items-center gap-3">
          <SidebarTrigger className="-ml-1.5 text-muted-foreground" />
          <Separator orientation="vertical" className="h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                {pageLabel ? (
                  <BreadcrumbLink render={<Link to={homePath} />}>{roleLabel}</BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{roleLabel}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
              {pageLabel && (
                <>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="font-semibold">{pageLabel}</BreadcrumbPage>
                  </BreadcrumbItem>
                </>
              )}
            </BreadcrumbList>
          </Breadcrumb>
        </div>

        <div className="flex items-center gap-2">
          <span className="mr-2 hidden items-center gap-2 text-sm text-muted-foreground xl:flex">
            <CalendarDays className="size-4" aria-hidden />
            {today} WIB
          </span>
          <ThemeToggle />
          <UserMenu me={me} onSignOut={onSignOut} />
        </div>
      </header>

      {/* Mobile: navy bar; the sidebar opens as a sheet. */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 bg-sidebar px-3 py-2.5 md:hidden">
        <div className="flex items-center gap-1">
          <SidebarTrigger
            size="icon"
            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          />
          <BrandLogo caption={pageLabel ?? roleLabel} logoClassName="h-8" />
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground" />
          <UserMenu me={me} onSignOut={onSignOut} tone="dark" />
        </div>
      </header>
    </>
  )
}
