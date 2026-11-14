import { Progress } from "@/components/ui/progress"
import { formatHours } from "@/lib/format"
import { cn } from "@/lib/utils"

interface HoursRemainingProps {
  left: number
  bought: number
  className?: string
}

export function HoursRemaining({ left, bought, className }: HoursRemainingProps) {
  const percent = bought > 0 ? Math.round((left / bought) * 100) : 0
  const low = bought > 0 && left / bought <= 0.25

  return (
    <div className={cn("space-y-1.5", className)}>
      <p className="text-sm">
        <span className={cn("font-semibold tabular-nums", low && "text-destructive")}>{formatHours(left)}</span>
        <span className="text-muted-foreground"> of {formatHours(bought)} left</span>
      </p>
      <Progress value={percent} aria-label="Hours left" />
    </div>
  )
}
