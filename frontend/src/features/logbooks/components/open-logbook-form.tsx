import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { useClasses } from "@/features/classes"
import { formatMonth } from "@/lib/format"
import { currentWibMonth, shiftMonth } from "@/lib/month"
import { notifyError } from "@/lib/notify"
import type { Logbook, LogbookSummary } from "../api/logbooks.api"
import { useOpenLogbook } from "../hooks/use-logbooks"

/** How far back a tutor can open a logbook they forgot to start. */
const MONTHS_BACK = 12

interface OpenLogbookFormProps {
  /** Logbooks the tutor already has; their months aren't offered again. */
  existing: LogbookSummary[]
  onOpened: (logbook: Logbook) => void
}

export function OpenLogbookForm({ existing, onOpened }: OpenLogbookFormProps) {
  const classes = useClasses()
  const open = useOpenLogbook()
  const [chosenClass, setChosenClass] = useState("")
  const [chosenMonth, setChosenMonth] = useState("")

  // One class is the usual case, so it is picked without asking.
  const classId = chosenClass || (classes.data?.length === 1 ? classes.data[0].id : "")
  const taken = new Set(existing.filter((logbook) => logbook.class.id === classId).map((logbook) => logbook.month))
  const months = Array.from({ length: MONTHS_BACK + 1 }, (_, i) => shiftMonth(currentWibMonth(), -i)).filter(
    (month) => !taken.has(month),
  )
  const month = months.includes(chosenMonth) ? chosenMonth : (months[0] ?? "")

  return (
    <form
      className="space-y-5"
      onSubmit={(event) => {
        event.preventDefault()
        open.mutate({ classId, month }, { onSuccess: onOpened, onError: notifyError })
      }}
    >
      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="open-logbook-class">Class</FieldLabel>
          <Select
            value={classId || null}
            onValueChange={(value) => setChosenClass(value ?? "")}
            items={(classes.data ?? []).map((klass) => ({ value: klass.id, label: klass.name }))}
          >
            <SelectTrigger id="open-logbook-class" className="w-full">
              <SelectValue placeholder={classes.isPending ? "Loading classes…" : "Choose a class"} />
            </SelectTrigger>
            <SelectContent>
              {classes.data?.map((klass) => (
                <SelectItem key={klass.id} value={klass.id}>
                  {klass.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel htmlFor="open-logbook-month">Month</FieldLabel>
          <Select
            value={month || null}
            onValueChange={(value) => setChosenMonth(value ?? "")}
            items={months.map((value) => ({ value, label: formatMonth(value) }))}
            disabled={!classId || months.length === 0}
          >
            <SelectTrigger id="open-logbook-month" className="w-full">
              <SelectValue placeholder="Choose a month" />
            </SelectTrigger>
            <SelectContent>
              {months.map((value) => (
                <SelectItem key={value} value={value}>
                  {formatMonth(value)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {classId && months.length === 0 && (
            <FieldDescription>Every month in the last year already has a logbook for this class.</FieldDescription>
          )}
        </Field>
      </FieldGroup>
      <Button type="submit" disabled={!classId || !month || open.isPending}>
        {open.isPending && <Spinner />}
        Open logbook
      </Button>
    </form>
  )
}
