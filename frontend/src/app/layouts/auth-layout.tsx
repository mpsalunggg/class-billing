import { Outlet } from "react-router"
import { ThemeToggle } from "@/components/layout/theme-toggle"

export function AuthLayout() {
  return (
    <div className="flex min-h-svh flex-col items-center px-6">
      <main className="flex w-full max-w-[22.5rem] flex-1 flex-col justify-center py-12">
        <Outlet />
      </main>
      <footer className="flex items-center gap-3 py-4 text-xs text-muted-foreground">
        PT. Generasi Bintang Cemerlang
        <ThemeToggle />
      </footer>
    </div>
  )
}
