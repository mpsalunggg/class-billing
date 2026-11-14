import { formatHours, formatWibDate, formatWibRange } from "@/lib/format"
import type { LogbookEntry } from "../api/logbooks.api"

const FIELDS = [
  ["Topic", "topic"],
  ["Activities", "activities"],
  ["Tutor observation", "tutorObservation"],
  ["Future recommendation", "futureRecommendation"],
] as const

export function LogbookEntries({ entries }: { entries: LogbookEntry[] }) {
  return (
    <ol className="space-y-4">
      {entries.map((entry) => (
        <li key={entry.lesson.id} className="rounded-lg border bg-card">
          <header className="flex flex-wrap items-baseline justify-between gap-2 border-b px-4 py-3">
            <p className="font-medium">
              {formatWibDate(entry.lesson.startAt)}
              <span className="font-normal text-muted-foreground">, {formatWibRange(entry.lesson.startAt, entry.lesson.endAt)}</span>
            </p>
            <p className="text-sm text-muted-foreground tabular-nums">{formatHours(entry.lesson.hours)}</p>
          </header>
          <dl className="grid gap-4 p-4 sm:grid-cols-2">
            {FIELDS.map(([label, key]) => (
              <div key={key} className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
                <dd className="text-sm leading-relaxed">{entry[key]}</dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ol>
  )
}
