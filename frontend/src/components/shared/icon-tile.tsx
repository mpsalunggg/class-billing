import type { LucideIcon } from "lucide-react"
import type { Tone } from "@/lib/tone"
import { cn } from "@/lib/utils"

const TONES: Record<Tone, string> = {
  navy: "bg-primary/10 text-primary dark:bg-primary/15",
  gold: "bg-accent/20 text-warning-foreground dark:text-accent",
  success: "bg-success/12 text-success",
  destructive: "bg-destructive/10 text-destructive",
}

interface IconTileProps {
  tone?: Tone
  /** An icon, or a name whose first letter is shown. */
  icon?: LucideIcon
  label?: string
  className?: string
}

/** A small coloured square that gives a row or a counter its identity. */
export function IconTile({ tone = "navy", icon: Icon, label, className }: IconTileProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-md text-base font-semibold",
        TONES[tone],
        className,
      )}
    >
      {Icon ? <Icon className="size-[1.125rem]" /> : label?.trim().charAt(0).toUpperCase()}
    </span>
  )
}
