import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2 } from "lucide-react"
import type { ReactNode } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { ApiError } from "@/lib/api-client"
import { notifyError } from "@/lib/notify"

const schema = z.object({ text: z.string().trim().min(1, "This can't be empty.") })
type Values = z.infer<typeof schema>

interface ReasonDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  label: string
  placeholder?: string
  submitLabel: string
  /** Submit with the trimmed text; reject to keep the dialog open and show the error. */
  onSubmit: (text: string) => Promise<unknown>
}

/** A dialog that asks for one required piece of text: a void reason, a cancel reason, a review note. */
export function ReasonDialog({ open, onOpenChange, ...props }: ReasonDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open && <ReasonForm {...props} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function ReasonForm({
  title,
  description,
  label,
  placeholder,
  submitLabel,
  onSubmit,
  onDone,
}: Omit<ReasonDialogProps, "open" | "onOpenChange"> & { onDone: () => void }) {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { text: "" } })
  const { errors, isSubmitting } = form.formState

  const submit = form.handleSubmit(async ({ text }) => {
    try {
      await onSubmit(text)
      onDone()
    } catch (error) {
      // The API names the field (reason / note); this form has just the one.
      if (error instanceof ApiError && error.code === "validation_failed") {
        const message = Object.values(error.details ?? {})[0] ?? error.message
        form.setError("text", { type: "server", message })
      } else {
        notifyError(error)
      }
    }
  })

  return (
    <form onSubmit={submit} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <Field data-invalid={Boolean(errors.text)}>
        <FieldLabel htmlFor="reason-text">{label}</FieldLabel>
        <Textarea id="reason-text" rows={3} placeholder={placeholder} autoFocus aria-invalid={Boolean(errors.text)} {...form.register("text")} />
        <FieldError errors={[errors.text]} />
      </Field>
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}
