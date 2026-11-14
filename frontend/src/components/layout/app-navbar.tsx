import { CalendarDays, Menu } from "lucide-react"
import { useState } from "react"
import { BrandLogo } from "@/components/shared/brand-logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { formatWibDate } from "@/lib/format"
import type { Me } from "@/types/api"
import { AppSidebar, type SidebarItem } from "./app-sidebar"
import { ThemeToggle } from "./theme-toggle"
import { UserMenu } from "./user-menu"

interface AppNavbarProps {
  me: Me
  items: SidebarItem[]
  homePath: string
  roleLabel: string
  pageLabel?: string
  onSignOut: () => void
}

export function AppNavbar({ me, items, homePath, roleLabel, pageLabel, onSignOut }: AppNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [today] = useState(() => formatWibDate(new Date().toISOString()))

  return (
    <>
      {/* Desktop: light bar above the content. */}
      <header className="sticky top-0 z-30 hidden h-16 items-center justify-between gap-4 border-b bg-background/85 px-8 backdrop-blur supports-backdrop-filter:bg-background/70 lg:flex">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-sm">
            <li className="text-muted-foreground">{roleLabel}</li>
            {pageLabel && (
              <>
                <li aria-hidden className="text-muted-foreground/50">
                  /
                </li>
                <li aria-current="page" className="font-semibold">
                  {pageLabel}
                </li>
              </>
            )}
          </ol>
        </nav>

        <div className="flex items-center gap-2">
          <span className="mr-2 hidden items-center gap-2 text-sm text-muted-foreground xl:flex">
            <CalendarDays className="size-4" aria-hidden />
            {today} WIB
          </span>
          <ThemeToggle />
          <UserMenu me={me} onSignOut={onSignOut} />
        </div>
      </header>

      {/* Mobile: navy bar; the sidebar opens in a sheet. */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-2 bg-sidebar px-3 py-2.5 lg:hidden">
        <div className="flex items-center gap-1">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open menu"
                  className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-white"
                />
              }
            >
              <Menu />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground [&>[data-slot=sheet-close]]:text-sidebar-foreground"
            >
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <AppSidebar items={items} homePath={homePath} caption={roleLabel} onNavigate={() => setMenuOpen(false)} />
            </SheetContent>
          </Sheet>
          <BrandLogo caption={pageLabel ?? roleLabel} logoClassName="h-8" />
        </div>
        <div className="flex items-center gap-1">
          <ThemeToggle className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-white" />
          <UserMenu me={me} onSignOut={onSignOut} tone="dark" />
        </div>
      </header>
    </>
  )
}
