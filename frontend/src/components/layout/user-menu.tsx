import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Me } from "@/types/api"

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export function UserMenu({ me, onSignOut }: { me: Me; onSignOut: () => void }) {
  return (
    <div className="space-y-2 border-t border-sidebar-border pt-4">
      <div className="flex items-center gap-3 px-1">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-xs font-semibold text-white">
          {initials(me.fullName)}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium text-white">{me.fullName}</p>
          <p className="truncate text-xs text-sidebar-foreground/65">{me.email}</p>
        </div>
      </div>
      <Button
        variant="ghost"
        onClick={onSignOut}
        className="w-full justify-start gap-3 pl-4 text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-white"
      >
        <LogOut aria-hidden />
        Sign out
      </Button>
    </div>
  )
}
