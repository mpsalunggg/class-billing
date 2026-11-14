import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import logo from "@/assets/logo.png"
import { cn } from "@/lib/utils"

export interface HeroStat {
  icon: LucideIcon
  value: string
  label: string
  tone?: "gold" | "success" | "destructive"
}

const BADGE = {
  gold: "bg-accent text-accent-foreground",
  success: "bg-success text-success-foreground",
  destructive: "bg-destructive text-white",
}

interface HeroBannerProps {
  title: string
  description?: string
  stats?: HeroStat[]
  action?: ReactNode
  className?: string
}

/** The coloured opening card of each home page: a greeting and the numbers that matter today. */
export function HeroBanner({ title, description, stats = [], action, className }: HeroBannerProps) {
  return (
    <section className={cn("relative overflow-hidden rounded-xl bg-hero p-6 text-hero-foreground shadow-card sm:p-8", className)}>
      <img
        src={logo}
        alt=""
        aria-hidden
        className="pointer-events-none absolute -right-10 -bottom-14 h-64 w-auto opacity-[0.12] select-none sm:h-72"
      />
      <div className="relative max-w-xl space-y-2">
        <h1 className="text-2xl leading-tight font-semibold tracking-tight sm:text-[1.75rem]">{title}</h1>
        {description && <p className="text-hero-foreground/75">{description}</p>}
      </div>

      {(stats.length > 0 || action) && (
        <div className="relative mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
          {stats.map(({ icon: Icon, value, label, tone = "gold" }) => (
            <div key={label} className="flex items-center gap-3">
              <span className={cn("flex size-11 items-center justify-center rounded-full", BADGE[tone])}>
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="leading-tight">
                <p className="text-sm text-hero-foreground/70">{label}</p>
                <p className="text-lg font-semibold tabular-nums">{value}</p>
              </div>
            </div>
          ))}
          {action && <div className="ml-auto">{action}</div>}
        </div>
      )}
    </section>
  )
}
