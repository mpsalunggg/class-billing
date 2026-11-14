import { Outlet } from "react-router"
import { ThemeToggle } from "@/components/layout/theme-toggle"

export function AuthLayout() {
  return (
    <div className="flex min-h-svh flex-col items-center px-6">
      <main className="flex w-full max-w-[26rem] flex-1 flex-col justify-center py-12">
        <div className="rounded-xl border bg-card p-8 shadow-card sm:p-10">
          <Outlet />
        </div>
      </main>
      <footer className="flex items-center gap-3 py-4 text-xs text-muted-foreground">
        PT. Generasi Bintang Cemerlang
        <ThemeToggle />
      </footer>
    </div>
  )
}
