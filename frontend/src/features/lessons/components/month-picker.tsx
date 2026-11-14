import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { formatMonth } from "@/lib/format"
import { shiftMonth } from "@/lib/month"

export function MonthPicker({ month, onChange }: { month: string; onChange: (month: string) => void }) {
  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="icon-sm" onClick={() => onChange(shiftMonth(month, -1))} aria-label="Previous month">
        <ChevronLeft />
      </Button>
      <p className="min-w-36 text-center text-sm font-medium" aria-live="polite">
        {formatMonth(month)}
      </p>
      <Button variant="outline" size="icon-sm" onClick={() => onChange(shiftMonth(month, 1))} aria-label="Next month">
        <ChevronRight />
      </Button>
    </div>
  )
}
