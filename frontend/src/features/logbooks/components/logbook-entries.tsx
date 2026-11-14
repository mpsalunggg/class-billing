import type { ReactNode } from "react"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatHours, formatWibDate, formatWibRange } from "@/lib/format"
import type { LogbookEntry } from "../api/logbooks.api"

const FIELDS = [
  ["Topic", "topic"],
  ["Activities", "activities"],
  ["Tutor observation", "tutorObservation"],
  ["Future recommendation", "futureRecommendation"],
] as const

interface LogbookEntriesProps {
  entries: LogbookEntry[]
  /** Buttons shown in the header of every entry, e.g. Edit and Delete for a tutor. */
  actions?: (entry: LogbookEntry) => ReactNode
}

export function LogbookEntries({ entries, actions }: LogbookEntriesProps) {
  return (
    <ol className="space-y-4">
      {entries.map((entry) => (
        <li key={entry.lesson.id}>
          <Card>
            <CardHeader className="border-b">
              <CardTitle>
                {formatWibDate(entry.lesson.startAt)}
                <span className="font-normal text-muted-foreground">, {formatWibRange(entry.lesson.startAt, entry.lesson.endAt)}</span>
              </CardTitle>
              <CardAction className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground tabular-nums">{formatHours(entry.lesson.hours)}</p>
                {actions?.(entry)}
              </CardAction>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2">
                {FIELDS.map(([label, key]) => (
                  <div key={key} className="space-y-1">
                    <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                    <dd className="text-sm leading-relaxed">{entry[key]}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </li>
      ))}
    </ol>
  )
}
