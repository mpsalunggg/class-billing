import logo from "@/assets/logo.png"
import { cn } from "@/lib/utils"

interface BrandLogoProps {
  /** Text under the wordmark, e.g. the signed-in role. */
  caption?: string
  /** `light` on the navy sidebar, `dark` on the surface. */
  tone?: "light" | "dark"
  showWordmark?: boolean
  className?: string
  logoClassName?: string
}

export function BrandLogo({
  caption,
  tone = "light",
  showWordmark = true,
  className,
  logoClassName,
}: BrandLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <img
        src={logo}
        alt={showWordmark ? "" : "Star Generation"}
        className={cn("h-9 w-auto shrink-0 object-contain", logoClassName)}
      />
      {showWordmark && (
        <span className="leading-tight">
          <span
            className={cn(
              "block text-[0.9375rem] font-semibold tracking-tight",
              tone === "light" ? "text-white" : "text-foreground",
            )}
          >
            Star Generation
          </span>
          {caption && (
            <span className={cn("block text-xs", tone === "light" ? "text-sidebar-foreground/70" : "text-muted-foreground")}>
              {caption}
            </span>
          )}
        </span>
      )}
    </div>
  )
}
