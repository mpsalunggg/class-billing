import { CircleAlert, MessageSquare, Pencil, Plus, Send, Trash2 } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { useSearchParams } from "react-router"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { StatusBadge } from "@/components/shared/status-badge"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ALL_LOGBOOKS, type Logbook, type LogbookEntry, type LogbookSummary } from "../api/logbooks.api"
import { LogbookEntries } from "../components/logbook-entries"
import { OpenLogbookForm } from "../components/open-logbook-form"
import { useDeleteEntry, useLogbook, useLogbooks, useSaveEntry, useSubmitLogbook } from "../hooks/use-logbooks"
import { formatMonth, formatMonthStart, formatWibDate, formatWibRange } from "@/lib/format"
import { currentWibMonth, shiftMonth } from "@/lib/month"
import { notifyError } from "@/lib/notify"
import { EntryForm } from "../components/entry-form"
import type { EntryValues } from "../schemas/entry.schema"

const STATUS_LABEL: Record<LogbookSummary["status"], string> = {
  draft: "draft",
  submitted: "submitted",
  changes_requested: "changes requested",
  approved: "approved",
}

/** "October 2026, submitted" */
function logbookLabel(logbook: LogbookSummary): string {
  return `${formatMonth(logbook.month)}, ${STATUS_LABEL[logbook.status]}`
}

export function LogbookEditorPage() {
  const [params, setParams] = useSearchParams()
  const logbooks = useLogbooks(ALL_LOGBOOKS)

  const logbookId = params.get("logbook")
  const summaries = useMemo(() => logbooks.data?.items ?? [], [logbooks.data])

  const selectedId = useMemo(() => {
    if (logbookId && summaries.some((summary) => summary.id === logbookId)) return logbookId
    const current = summaries.find((summary) => summary.month === currentWibMonth())
    return current?.id ?? summaries[0]?.id ?? null
  }, [logbookId, summaries])

  const logbook = useLogbook(selectedId ?? "")

  const [opening, setOpening] = useState(false)

  const select = (id: string) => setParams({ logbook: id }, { replace: true })
  const onOpened = (opened: Logbook) => {
    setOpening(false)
    select(opened.id)
  }

  if (logbooks.isPending) return <TableSkeleton rows={5} />
  if (logbooks.isError) {
    return <ErrorState error={logbooks.error} onRetry={() => void logbooks.refetch()} />
  }

  if (summaries.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Logbook" description="Write one entry after each lesson, then submit when the month is complete." />
        <Card>
          <CardHeader>
            <CardTitle>Open a logbook</CardTitle>
            <CardDescription>One logbook per class and month, with an entry for each finished lesson.</CardDescription>
          </CardHeader>
          <CardContent>
            <OpenLogbookForm existing={summaries} onOpened={onOpened} />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!selectedId) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title={logbook.data ? `${formatMonth(logbook.data.month)} logbook` : "Logbook"}
        description={logbook.data?.class.name}
        actions={
          <>
            <Select
              value={selectedId}
              onValueChange={(value) => select(value ?? "")}
              items={summaries.map((summary) => ({ value: summary.id, label: logbookLabel(summary) }))}
            >
              <SelectTrigger className="w-auto" aria-label="Logbook">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {summaries.map((summary) => (
                  <SelectItem key={summary.id} value={summary.id}>
                    {logbookLabel(summary)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => setOpening(true)}>
              <Plus aria-hidden />
              Open a month
            </Button>
          </>
        }
      />

      <Dialog open={opening} onOpenChange={setOpening}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Open a logbook</DialogTitle>
            <DialogDescription>
              Pick a month you taught, up to a year back. Months that already have a logbook aren&apos;t listed.
            </DialogDescription>
          </DialogHeader>
          <OpenLogbookForm existing={summaries} onOpened={onOpened} />
        </DialogContent>
      </Dialog>

      {logbook.isPending ? (
        <TableSkeleton rows={5} />
      ) : logbook.isError ? (
        <ErrorState error={logbook.error} onRetry={() => void logbook.refetch()} />
      ) : (
        <LogbookBody logbook={logbook.data} focusLesson={params.get("lesson")} />
      )}
    </div>
  )
}

function LogbookBody({ logbook, focusLesson }: { logbook: Logbook; focusLesson: string | null }) {
  const saveEntry = useSaveEntry()
  const deleteEntry = useDeleteEntry()
  const submit = useSubmitLogbook()

  const [editing, setEditing] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<LogbookEntry | null>(null)
  const focusRef = useRef<HTMLDivElement>(null)

  // The schedule page links here for one lesson: bring its form into view.
  useEffect(() => {
    if (focusLesson) focusRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
  }, [focusLesson])

  const editable = logbook.status === "draft" || logbook.status === "changes_requested"
  const missing = logbook.lessonsWithoutEntry ?? []
  const finished = logbook.entries.length + missing.length
  // The month has to be over before the logbook can be sent to the admin.
  const monthOver = currentWibMonth() > logbook.month
  const canSubmit = editable && monthOver && finished > 0 && missing.length === 0

  const submitFrom = formatMonthStart(shiftMonth(logbook.month, 1))
  const footer =
    logbook.status === "submitted"
      ? "Sent to the admin for review."
      : logbook.status === "approved"
        ? "Approved. This logbook is read-only."
        : !monthOver
          ? `You can submit from ${submitFrom}, once every finished lesson has an entry.`
          : missing.length > 0
            ? `Write the ${missing.length} missing ${missing.length === 1 ? "entry" : "entries"} to submit.`
            : finished === 0
              ? `No finished lessons in ${formatMonth(logbook.month)}, so there is nothing to submit.`
              : `Every finished lesson has an entry. Send the ${formatMonth(logbook.month)} logbook to the admin.`

  return (
    <div className="space-y-4">
      {logbook.status === "changes_requested" && logbook.reviewNote && (
        <Alert variant="warning">
          <MessageSquare aria-hidden />
          <AlertTitle>The admin asked for changes</AlertTitle>
          <AlertDescription>{logbook.reviewNote}</AlertDescription>
        </Alert>
      )}
      {logbook.status === "submitted" && (
        <Alert>
          <CircleAlert aria-hidden />
          <AlertDescription>
            Waiting for review. The logbook is read-only until the admin approves it or sends it back.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="border-b">
          <CardTitle>{`${logbook.entries.length} of ${finished} finished lessons written`}</CardTitle>
          <CardDescription>
            Lessons appear here once they have ended. Cancelled lessons don&apos;t need an entry.
          </CardDescription>
          <CardAction>
            <StatusBadge status={logbook.status} />
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <LogbookEntries
            entries={logbook.entries}
            actions={
              editable
                ? (entry) => (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setEditing(entry.lesson.id)}>
                        <Pencil aria-hidden />
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleting(entry)}>
                        <Trash2 aria-hidden />
                        Delete
                      </Button>
                    </div>
                  )
                : undefined
            }
          />

          {editing && (
            <Card className="border-dashed">
              <CardContent>
                <EntryForm
                  lessonLabel="Edit this entry"
                  initialValues={entryValues(logbook, editing)}
                  submitLabel="Save entry"
                  onCancel={() => setEditing(null)}
                  onSubmit={(values) =>
                    saveEntry.mutateAsync({ logbookId: logbook.id, lessonId: editing, entry: values }).then(() => setEditing(null))
                  }
                />
              </CardContent>
            </Card>
          )}

          {missing.map((lesson) => (
            <Card
              key={lesson.id}
              className="border-dashed"
              id={`lesson-${lesson.id}`}
              ref={lesson.id === focusLesson ? focusRef : undefined}
            >
              <CardContent>
                <EntryForm
                  lessonLabel={`${formatWibDate(lesson.startAt)}, ${formatWibRange(lesson.startAt, lesson.endAt)}`}
                  onSubmit={(values) => saveEntry.mutateAsync({ logbookId: logbook.id, lessonId: lesson.id, entry: values })}
                />
              </CardContent>
            </Card>
          ))}

          {logbook.entries.length === 0 && missing.length === 0 && (
            <p className="text-sm text-muted-foreground">No lessons in this month yet.</p>
          )}
        </CardContent>

        <CardFooter className="flex-wrap justify-between gap-3">
          <p className="text-sm text-muted-foreground">{footer}</p>
          {editable && (
            <Button disabled={!canSubmit || submit.isPending} onClick={() => submit.mutate(logbook.id, { onError: notifyError })}>
              <Send aria-hidden />
              Finalise and submit
            </Button>
          )}
        </CardFooter>
      </Card>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this entry?"
        description={
          deleting &&
          `${formatWibDate(deleting.lesson.startAt)}. You can write it again as long as the logbook is still editable.`
        }
        confirmLabel="Delete entry"
        pending={deleteEntry.isPending}
        onConfirm={() =>
          deleteEntry.mutate(
            { logbookId: logbook.id, lessonId: deleting!.lesson.id },
            {
              onSuccess: () => setDeleting(null),
              onError: notifyError,
            },
          )
        }
      />
    </div>
  )
}

function entryValues(logbook: Logbook, lessonId: string): EntryValues {
  const entry = logbook.entries.find((item) => item.lesson.id === lessonId)
  return {
    topic: entry?.topic ?? "",
    activities: entry?.activities ?? "",
    tutorObservation: entry?.tutorObservation ?? "",
    futureRecommendation: entry?.futureRecommendation ?? "",
  }
}
