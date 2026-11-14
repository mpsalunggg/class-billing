import { format, isValid, parse } from "date-fns"
import { CalendarDays } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

const VALUE_FORMAT = "yyyy-MM-dd"
// The value always has a full date, so the reference date `parse` falls back on is never used.
const REFERENCE_DATE = new Date(0)

interface DatePickerProps {
  id?: string
  /** A calendar day as `YYYY-MM-DD`, or "" when none is chosen. */
  value: string
  onChange: (value: string) => void
  placeholder?: string
  invalid?: boolean
}

export function DatePicker({ id, value, onChange, placeholder = "Pick a date", invalid }: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const parsed = parse(value, VALUE_FORMAT, REFERENCE_DATE)
  const selected = isValid(parsed) ? parsed : undefined

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            aria-invalid={invalid}
            className={cn("w-full justify-start font-normal", !selected && "text-muted-foreground")}
          />
        }
      >
        <CalendarDays aria-hidden />
        {selected ? format(selected, "EEE, d MMM yyyy") : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          onSelect={(day) => {
            onChange(day ? format(day, VALUE_FORMAT) : "")
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
