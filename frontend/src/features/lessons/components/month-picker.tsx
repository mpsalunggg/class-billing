import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group"
import { formatMonth } from "@/lib/format"
import { shiftMonth } from "@/lib/month"

export function MonthPicker({ month, onChange }: { month: string; onChange: (month: string) => void }) {
  return (
    <ButtonGroup aria-label="Month">
      <Button variant="outline" size="icon-sm" onClick={() => onChange(shiftMonth(month, -1))} aria-label="Previous month">
        <ChevronLeft />
      </Button>
      <ButtonGroupText className="h-7 min-w-36 justify-center bg-background" aria-live="polite">
        {formatMonth(month)}
      </ButtonGroupText>
      <Button variant="outline" size="icon-sm" onClick={() => onChange(shiftMonth(month, 1))} aria-label="Next month">
        <ChevronRight />
      </Button>
    </ButtonGroup>
  )
}
