import { Money } from "@/components/shared/money"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { formatHours } from "@/lib/format"
import type { EarningsPreview } from "../api/logbooks.api"

export function EarningsPreviewCard({ preview, loading }: { preview?: EarningsPreview; loading: boolean }) {
  return (
    <Card aria-labelledby="earnings-preview">
      <CardHeader>
        <CardTitle id="earnings-preview" className="font-semibold">
          Earnings preview
        </CardTitle>
        <CardDescription>
          {preview ? `What ${preview.tutor.fullName} earns when you approve.` : "What the tutor earns when you approve."}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {loading || !preview ? (
          <Skeleton className="h-28 w-full" />
        ) : (
          <dl className="space-y-2 text-sm">
            <Row label="Lessons" value={String(preview.lessons)} />
            <Row label="Hours" value={formatHours(preview.hours)} />
            <Row label="Tutor rate" value={<><Money amount={preview.tutorRate} /> / h</>} />
            {preview.alreadyEarned > 0 && <Row label="Already paid" value={`${preview.alreadyEarned} lessons`} />}
            <div className="flex items-baseline justify-between border-t pt-3">
              <dt className="font-medium">Total</dt>
              <dd className="text-xl font-semibold">
                <Money amount={preview.total} />
              </dd>
            </div>
            <p className="pt-1 text-xs text-muted-foreground">Counted once per lesson at today's tutor rate. Approving again adds nothing.</p>
          </dl>
        )}
      </CardContent>
    </Card>
  )
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  )
}
