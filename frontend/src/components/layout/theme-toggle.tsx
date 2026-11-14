import { Monitor, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useTheme, type Theme } from "@/lib/theme"
import { cn } from "@/lib/utils"

const NEXT: Record<Theme, Theme> = { light: "dark", dark: "system", system: "light" }
const ICON = { light: Sun, dark: Moon, system: Monitor }
const LABEL: Record<Theme, string> = { light: "light", dark: "dark", system: "your device's" }

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const Icon = ICON[theme]
  const next = NEXT[theme]

  const label = `Switch to ${LABEL[next]} theme`

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className={cn("text-muted-foreground", className)}
            onClick={() => setTheme(next)}
            aria-label={label}
          />
        }
      >
        <Icon />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}
