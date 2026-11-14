import { zodResolver } from "@hookform/resolvers/zod"
import { CircleAlert } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { DatePicker } from "@/components/shared/date-picker"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useClasses } from "@/features/classes"
import { useScheduleLesson } from "../hooks/use-lessons"
import { ApiError } from "@/lib/api-client"
import { applyApiError } from "@/lib/forms"
import { notifyError } from "@/lib/notify"
import { lessonSchema, toWibIso, type LessonValues } from "../schemas/lesson.schema"

export interface LessonRange {
  startAt: string
  endAt: string
}

interface ScheduleLessonDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Called with the range that clashed, so the page can say which lesson it is. */
  onClash?: (range: LessonRange) => void
  /** The clash message, shown inside the dialog. */
  clashMessage?: string | null
}

export function ScheduleLessonDialog({ open, onOpenChange, onClash, clashMessage }: ScheduleLessonDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open && (
          <ScheduleLessonForm clashMessage={clashMessage} onDone={() => onOpenChange(false)} onClash={onClash} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ScheduleLessonForm({
  clashMessage,
  onDone,
  onClash,
}: {
  clashMessage?: string | null
  onDone: () => void
  onClash?: (range: LessonRange) => void
}) {
  const classes = useClasses()
  const schedule = useScheduleLesson()

  const form = useForm<LessonValues>({
    resolver: zodResolver(lessonSchema),
    defaultValues: { classId: "", date: "", start: "", end: "" },
  })
  const { errors } = form.formState

  const onSubmit = form.handleSubmit((values) => {
    const range = {
      startAt: toWibIso(values.date, values.start),
      endAt: toWibIso(values.date, values.end),
    }
    schedule.mutate(
      { classId: values.classId, ...range },
      {
        onSuccess: onDone,
        onError: (error) => {
          if (error instanceof ApiError && error.code === "lesson_overlap") {
            onClash?.(range)
            return
          }
          if (applyApiError(form.setError, error)) return
          notifyError(error)
        },
      },
    )
  })

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Schedule lesson</DialogTitle>
        <DialogDescription>Times are in WIB (UTC+7).</DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field data-invalid={Boolean(errors.classId)}>
          <FieldLabel htmlFor="lesson-class">Class</FieldLabel>
          <Controller
            control={form.control}
            name="classId"
            render={({ field }) => (
              <Select
                value={field.value || null}
                onValueChange={(value) => field.onChange(value ?? "")}
                items={(classes.data ?? []).map((klass) => ({ value: klass.id, label: klass.name }))}
              >
                <SelectTrigger id="lesson-class" className="w-full" aria-invalid={Boolean(errors.classId)}>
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
            )}
          />
          <FieldError errors={[errors.classId]} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-3">
          <Field data-invalid={Boolean(errors.date)}>
            <FieldLabel htmlFor="lesson-date">Date</FieldLabel>
            <Controller
              control={form.control}
              name="date"
              render={({ field }) => (
                <DatePicker id="lesson-date" value={field.value} onChange={field.onChange} invalid={Boolean(errors.date)} />
              )}
            />
            <FieldError errors={[errors.date]} />
          </Field>
          <Field data-invalid={Boolean(errors.start)}>
            <FieldLabel htmlFor="lesson-start">Start</FieldLabel>
            <Input id="lesson-start" type="time" aria-invalid={Boolean(errors.start)} {...form.register("start")} />
            <FieldError errors={[errors.start]} />
          </Field>
          <Field data-invalid={Boolean(errors.end)}>
            <FieldLabel htmlFor="lesson-end">End</FieldLabel>
            <Input id="lesson-end" type="time" aria-invalid={Boolean(errors.end)} {...form.register("end")} />
            <FieldError errors={[errors.end]} />
          </Field>
        </div>

        {clashMessage && (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{clashMessage}</AlertDescription>
          </Alert>
        )}
      </FieldGroup>

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={schedule.isPending}>
          {schedule.isPending && <Spinner />}
          Schedule lesson
        </Button>
      </DialogFooter>
    </form>
  )
}
