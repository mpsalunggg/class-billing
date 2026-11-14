import { formatWibDate, formatWibRange } from "@/lib/format"
import { cn } from "@/lib/utils"

interface WibDateTimeProps {
  start: string
  end?: string
  className?: string
}

/** "Tue, 3 Nov 2026, 16:00–17:30 WIB", in Jakarta time whatever the browser's zone. */
export function WibDateTime({ start, end, className }: WibDateTimeProps) {
  return (
    <time dateTime={start} className={cn("tabular-nums", className)}>
      {formatWibDate(start)}
      {end && <span className="text-muted-foreground">, {formatWibRange(start, end)}</span>}
    </time>
  )
}
