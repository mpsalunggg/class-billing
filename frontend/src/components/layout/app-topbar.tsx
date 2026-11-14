import { Menu } from "lucide-react"
import { useState } from "react"
import { BrandLogo } from "@/components/shared/brand-logo"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { AppSidebar, type AppSidebarProps } from "./app-sidebar"

// Mobile only: the sidebar opens in a sheet.
export function AppTopbar(props: Omit<AppSidebarProps, "onNavigate">) {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between bg-sidebar px-4 py-3 lg:hidden">
      <BrandLogo caption={props.caption} />
      <Sheet open={open} onOpenChange={setOpen}>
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
          <AppSidebar {...props} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </header>
  )
}
