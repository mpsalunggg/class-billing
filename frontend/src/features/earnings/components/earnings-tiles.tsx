import { BadgeDollarSign, Clock, Wallet } from "lucide-react"
import { StatCard } from "@/components/shared/stat-card"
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
      icon: Wallet,
      tone: "success" as const,
      label: "Earned to date",
      value: formatIdr(summary.earnedToDate),
      meta: "From approved logbooks",
    },
    {
      icon: Clock,
      tone: "gold" as const,
      label: "Waiting for approval",
      value: formatIdr(summary.waitingForApproval),
      meta: summary.waitingForApproval === 0 ? "Nothing waiting" : "Submitted, not approved yet",
    },
    {
      icon: BadgeDollarSign,
      tone: "navy" as const,
      label: "Your rate",
      value: formatIdr(tutorRate),
      meta: className ? `per hour, ${className}` : "per hour",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {tiles.map((tile) => (
        <StatCard key={tile.label} {...tile} />
      ))}
    </div>
  )
}
