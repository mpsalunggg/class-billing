import { ChevronDown, LogOut } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import type { Me } from "@/types/api"

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

interface UserMenuProps {
  me: Me
  onSignOut: () => void
  /** `light` on the surface navbar, `dark` on the navy mobile bar. */
  tone?: "light" | "dark"
}

export function UserMenu({ me, onSignOut, tone = "light" }: UserMenuProps) {
  const firstName = me.fullName.split(" ")[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-2 rounded-full py-1 pr-2 pl-1 text-sm font-medium transition-colors outline-none focus-visible:ring-2",
          tone === "light"
            ? "hover:bg-muted focus-visible:ring-ring"
            : "text-sidebar-foreground hover:bg-sidebar-accent focus-visible:ring-sidebar-ring",
        )}
        aria-label={`Account menu for ${me.fullName}`}
      >
        <Avatar className="size-8">
          <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
            {initials(me.fullName)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden sm:inline">{firstName}</span>
        <ChevronDown className="size-4 opacity-60" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="space-y-0.5 py-2 font-normal">
            <span className="block truncate text-sm font-medium text-foreground">{me.fullName}</span>
            <span className="block truncate text-xs text-muted-foreground">{me.email}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onSignOut}>
          <LogOut aria-hidden />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
