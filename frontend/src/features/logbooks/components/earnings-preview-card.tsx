import { Money } from "@/components/shared/money"
import { Skeleton } from "@/components/ui/skeleton"
import { formatHours } from "@/lib/format"
import type { EarningsPreview } from "../api/logbooks.api"

export function EarningsPreviewCard({ preview, loading }: { preview?: EarningsPreview; loading: boolean }) {
  return (
    <section className="rounded-lg border bg-card p-4" aria-labelledby="earnings-preview">
      <h2 id="earnings-preview" className="font-semibold">
        Earnings preview
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {preview ? `What ${preview.tutor.fullName} earns when you approve.` : "What the tutor earns when you approve."}
      </p>

      {loading || !preview ? (
        <Skeleton className="mt-4 h-28 w-full" />
      ) : (
        <dl className="mt-4 space-y-2 text-sm">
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
    </section>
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
