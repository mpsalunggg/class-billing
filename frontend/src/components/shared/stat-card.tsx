import type { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { Tone } from "@/lib/tone"
import { IconTile } from "./icon-tile"

interface StatCardProps {
  icon: LucideIcon
  tone: Tone
  label: string
  value: string
  meta?: string
}

export function StatCard({ icon, tone, label, value, meta }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-start gap-4">
        <IconTile icon={icon} tone={tone} className="size-11" />
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          {meta && <p className="text-xs text-muted-foreground">{meta}</p>}
        </div>
      </CardContent>
    </Card>
  )
}
