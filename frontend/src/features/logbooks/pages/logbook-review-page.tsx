import { ArrowLeft, CircleAlert, Lock } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { ReasonDialog } from "@/components/shared/reason-dialog"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Button } from "@/components/ui/button"
import { formatIdr, formatMonth, formatWibDate } from "@/lib/format"
import { notifyError } from "@/lib/notify"
import { ROUTES } from "@/lib/routes"
import { EarningsPreviewCard } from "../components/earnings-preview-card"
import { LogbookEntries } from "../components/logbook-entries"
import { useApproveLogbook, useEarningsPreview, useLogbook, useRequestChanges } from "../hooks/use-logbooks"

export function LogbookReviewPage() {
  const { logbookId = "" } = useParams()
  const logbook = useLogbook(logbookId)
  const reviewable = logbook.data?.status === "submitted"
  const preview = useEarningsPreview(logbookId, reviewable)

  const approve = useApproveLogbook()
  const requestChanges = useRequestChanges()
  const [approving, setApproving] = useState(false)
  const [sendingBack, setSendingBack] = useState(false)

  const back = (
    <Button variant="ghost" size="sm" render={<Link to={ROUTES.admin.logbooks} />}>
      <ArrowLeft aria-hidden />
      All logbooks
    </Button>
  )

  if (logbook.isPending) return <TableSkeleton rows={5} />
  if (logbook.isError) {
    return (
      <div className="space-y-4">
        {back}
        <ErrorState error={logbook.error} onRetry={() => void logbook.refetch()} />
      </div>
    )
  }

  const data = logbook.data
  const title = `${formatMonth(data.month)} logbook`

  return (
    <div className="space-y-6">
      {back}
      <PageHeader
        title={title}
        description={`${data.class.name}, by ${data.tutor.fullName}. ${data.entries.length} entries, one per finished lesson.`}
        actions={<StatusBadge status={data.status} />}
      />

      {data.status === "approved" && (
        <Alert>
          <Lock aria-hidden />
          <AlertDescription>Approved and read-only. Students who have paid for this class can read it.</AlertDescription>
        </Alert>
      )}
      {data.status === "changes_requested" && data.reviewNote && (
        <Alert variant="warning">
          <CircleAlert aria-hidden />
          <AlertTitle>Sent back to the tutor</AlertTitle>
          <AlertDescription>{data.reviewNote}</AlertDescription>
        </Alert>
      )}
      {data.lessonsWithoutEntry && data.lessonsWithoutEntry.length > 0 && (
        <Alert>
          <CircleAlert aria-hidden />
          <AlertTitle>Lessons without an entry</AlertTitle>
          <AlertDescription>{data.lessonsWithoutEntry.map((lesson) => formatWibDate(lesson.startAt)).join("; ")}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <LogbookEntries entries={data.entries} />

        {reviewable && (
          <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
            <EarningsPreviewCard preview={preview.data} loading={preview.isPending} />
            <div className="flex flex-col gap-2">
              <Button onClick={() => setApproving(true)}>Approve</Button>
              <Button variant="outline" onClick={() => setSendingBack(true)}>
                Request changes
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              After approval this logbook is read-only and visible to students who have paid for this class.
            </p>
          </aside>
        )}
      </div>

      <ConfirmDialog
        open={approving}
        onOpenChange={setApproving}
        title={`Approve the ${title}?`}
        description={
          preview.data
            ? `${data.tutor.fullName} earns ${formatIdr(preview.data.total)} for ${preview.data.lessons} lessons. The logbook becomes read-only and visible to paid students.`
            : "The logbook becomes read-only and visible to paid students."
        }
        confirmLabel="Approve logbook"
        pending={approve.isPending}
        onConfirm={() => approve.mutate(data.id, { onSuccess: () => setApproving(false), onError: notifyError })}
      />

      <ReasonDialog
        open={sendingBack}
        onOpenChange={setSendingBack}
        title="Request changes"
        description={`The logbook goes back to ${data.tutor.fullName} as editable. Nothing is earned until you approve.`}
        label="What needs fixing"
        submitLabel="Send back to tutor"
        onSubmit={(note) => requestChanges.mutateAsync({ id: data.id, note })}
      />
    </div>
  )
}

