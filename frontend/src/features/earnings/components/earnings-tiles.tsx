import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { formatIdr } from "@/lib/format"
import type { Earnings } from "../api/earnings.api"

interface EarningsTilesProps {
  earnings: Earnings
}

/** The three numbers a tutor checks: what they earned, what is pending, and their rate. */
export function EarningsTiles({ earnings }: EarningsTilesProps) {
  const { summary, tutorRate, lessons } = earnings
  const className = lessons[0]?.className

  const tiles = [
    {
      label: "Earned to date",
      value: formatIdr(summary.earnedToDate),
      meta: "From approved logbooks",
    },
    {
      label: "Waiting for approval",
      value: formatIdr(summary.waitingForApproval),
      meta: summary.waitingForApproval === 0 ? "Nothing waiting" : "Submitted, not approved yet",
    },
    {
      label: "Your rate",
      value: formatIdr(tutorRate),
      meta: className ? `per hour, ${className}` : "per hour",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {tiles.map((tile) => (
        <Card key={tile.label} className="gap-2">
          <CardHeader>
            <CardDescription>{tile.label}</CardDescription>
            <CardTitle className="text-2xl font-semibold tracking-tight tabular-nums">{tile.value}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">{tile.meta}</CardContent>
        </Card>
      ))}
    </div>
  )
}
