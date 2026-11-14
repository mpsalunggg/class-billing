import { Outlet } from "react-router"

export function AuthLayout() {
  return (
    <div className="flex min-h-svh flex-col items-center px-6">
      <main className="flex w-full max-w-[22.5rem] flex-1 flex-col justify-center py-12">
        <Outlet />
      </main>
      <footer className="py-6 text-xs text-muted-foreground">PT. Generasi Bintang Cemerlang</footer>
    </div>
  )
}
