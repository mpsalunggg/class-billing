import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { LogbookEntryInput } from "../api/logbooks.api"
import { applyApiError } from "@/lib/forms"
import { notifyError } from "@/lib/notify"
import { entrySchema, type EntryValues } from "../schemas/entry.schema"

interface EntryFormProps {
  /** The lesson the entry is about, used in the form's heading. */
  lessonLabel: string
  initialValues?: EntryValues
  submitLabel?: string
  onSubmit: (entry: LogbookEntryInput) => Promise<unknown>
  onCancel?: () => void
}

/** The four fields a tutor writes about one lesson. */
export function EntryForm({ lessonLabel, initialValues, submitLabel = "Save entry", onSubmit, onCancel }: EntryFormProps) {
  const form = useForm<EntryValues>({
    resolver: zodResolver(entrySchema),
    defaultValues: initialValues ?? { topic: "", activities: "", tutorObservation: "", futureRecommendation: "" },
  })
  const { errors, isSubmitting } = form.formState

  const submit = form.handleSubmit(async (values) => {
    try {
      await onSubmit(values)
    } catch (error) {
      if (!applyApiError(form.setError, error)) notifyError(error)
    }
  })

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <p className="font-medium">{lessonLabel}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={Boolean(errors.topic)}>
          <FieldLabel htmlFor="entry-topic">Topic</FieldLabel>
          <Input id="entry-topic" placeholder="What the lesson covered" aria-invalid={Boolean(errors.topic)} {...form.register("topic")} />
          <FieldError errors={[errors.topic]} />
        </Field>
        <Field data-invalid={Boolean(errors.activities)}>
          <FieldLabel htmlFor="entry-activities">Activities</FieldLabel>
          <Textarea id="entry-activities" rows={3} placeholder="What you did in class" aria-invalid={Boolean(errors.activities)} {...form.register("activities")} />
          <FieldError errors={[errors.activities]} />
        </Field>
        <Field data-invalid={Boolean(errors.tutorObservation)}>
          <FieldLabel htmlFor="entry-observation">Tutor observation</FieldLabel>
          <Textarea id="entry-observation" rows={3} placeholder="How the group did" aria-invalid={Boolean(errors.tutorObservation)} {...form.register("tutorObservation")} />
          <FieldError errors={[errors.tutorObservation]} />
        </Field>
        <Field data-invalid={Boolean(errors.futureRecommendation)}>
          <FieldLabel htmlFor="entry-recommendation">Future recommendation</FieldLabel>
          <Textarea id="entry-recommendation" rows={3} placeholder="What comes next" aria-invalid={Boolean(errors.futureRecommendation)} {...form.register("futureRecommendation")} />
          <FieldError errors={[errors.futureRecommendation]} />
        </Field>
      </div>
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Spinner />}
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
