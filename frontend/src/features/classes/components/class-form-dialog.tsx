import { zodResolver } from "@hookform/resolvers/zod"
import { Info } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { Alert, AlertDescription } from "@/components/ui/alert"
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
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { ApiError } from "@/lib/api-client"
import { formatIdr } from "@/lib/format"
import { applyApiError } from "@/lib/forms"
import { notifyError } from "@/lib/notify"
import type { ClassItem } from "../api/classes.api"
import { useTutors } from "../hooks/use-classes"
import { useSaveClass } from "../hooks/use-save-class"
import { classSchema, type ClassValues } from "../schemas/class.schema"

// Business errors that belong to one field rather than a toast.
const FIELD_FOR_ERROR: Partial<Record<string, keyof ClassValues>> = {
  capacity_below_enrolled: "capacity",
  tutor_role_required: "tutorId",
  tutor_schedule_clash: "tutorId",
}

interface ClassFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The class to edit; omitted when creating one. */
  editing?: ClassItem
}

export function ClassFormDialog({ open, onOpenChange, editing }: ClassFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {/* Remount per class so the form starts from that class's values. */}
        <ClassForm key={editing?.id ?? "new"} editing={editing} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

function ClassForm({ editing, onDone }: { editing?: ClassItem; onDone: () => void }) {
  const tutors = useTutors()
  const save = useSaveClass(editing?.id)

  const form = useForm<ClassValues>({
    resolver: zodResolver(classSchema),
    defaultValues: editing
      ? {
          name: editing.name,
          tutorId: editing.tutor.id,
          capacity: editing.capacity,
          packageHours: editing.packageHours,
          studentRate: editing.studentRate ?? 0,
          tutorRate: editing.tutorRate,
        }
      : { name: "", tutorId: "", packageHours: 12 },
  })
  const { errors } = form.formState
  const [packageHours, studentRate] = useWatch({ control: form.control, name: ["packageHours", "studentRate"] })
  const invoicePreview = Number.isFinite(packageHours * studentRate) ? packageHours * studentRate : 0

  const onSubmit = form.handleSubmit((values) =>
    save.mutate(values, {
      onSuccess: onDone,
      onError: (error) => {
        if (applyApiError(form.setError, error)) return
        const field = error instanceof ApiError ? FIELD_FOR_ERROR[error.code] : undefined
        if (field) form.setError(field, { type: "server", message: error.message })
        else notifyError(error)
      },
    }),
  )

  const number = { valueAsNumber: true } as const

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <DialogHeader>
        <DialogTitle>{editing ? `Edit ${editing.name}` : "New class"}</DialogTitle>
        <DialogDescription>
          Students pay the student rate per hour; the tutor earns the tutor rate per lesson hour.
        </DialogDescription>
      </DialogHeader>

      <FieldGroup>
        <Field data-invalid={Boolean(errors.name)}>
          <FieldLabel htmlFor="name">Class name</FieldLabel>
          <Input id="name" aria-invalid={Boolean(errors.name)} {...form.register("name")} />
          <FieldError errors={[errors.name]} />
        </Field>

        <Field data-invalid={Boolean(errors.tutorId)}>
          <FieldLabel htmlFor="tutorId">Tutor</FieldLabel>
          <Controller
            control={form.control}
            name="tutorId"
            render={({ field }) => (
              <Select
                value={field.value || null}
                onValueChange={(value) => field.onChange(value ?? "")}
                items={(tutors.data ?? []).map((t) => ({ value: t.id, label: t.fullName }))}
              >
                <SelectTrigger id="tutorId" className="w-full" aria-invalid={Boolean(errors.tutorId)}>
                  <SelectValue placeholder={tutors.isPending ? "Loading tutors…" : "Choose a tutor"} />
                </SelectTrigger>
                <SelectContent>
                  {tutors.data?.map((tutor) => (
                    <SelectItem key={tutor.id} value={tutor.id}>
                      {tutor.fullName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.tutorId]} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.capacity)}>
            <FieldLabel htmlFor="capacity">Capacity</FieldLabel>
            <Input id="capacity" type="number" min={1} aria-invalid={Boolean(errors.capacity)} {...form.register("capacity", number)} />
            {editing && <FieldDescription>Can't be below the {editing.seatsTaken} students holding a seat.</FieldDescription>}
            <FieldError errors={[errors.capacity]} />
          </Field>
          <Field data-invalid={Boolean(errors.packageHours)}>
            <FieldLabel htmlFor="packageHours">Package size</FieldLabel>
            <InputGroup>
              <InputGroupInput id="packageHours" type="number" min={0.5} step={0.5} aria-invalid={Boolean(errors.packageHours)} {...form.register("packageHours", number)} />
              <InputGroupAddon align="inline-end">
                <InputGroupText>hours</InputGroupText>
              </InputGroupAddon>
            </InputGroup>
            <FieldError errors={[errors.packageHours]} />
          </Field>
          <Field data-invalid={Boolean(errors.studentRate)}>
            <FieldLabel htmlFor="studentRate">Student rate per hour</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText>Rp</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput id="studentRate" type="number" min={0} step={1000} aria-invalid={Boolean(errors.studentRate)} {...form.register("studentRate", number)} />
            </InputGroup>
            <FieldError errors={[errors.studentRate]} />
          </Field>
          <Field data-invalid={Boolean(errors.tutorRate)}>
            <FieldLabel htmlFor="tutorRate">Tutor rate per hour</FieldLabel>
            <InputGroup>
              <InputGroupAddon>
                <InputGroupText>Rp</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput id="tutorRate" type="number" min={0} step={1000} aria-invalid={Boolean(errors.tutorRate)} {...form.register("tutorRate", number)} />
            </InputGroup>
            <FieldError errors={[errors.tutorRate]} />
          </Field>
        </div>

        <p className="text-sm text-muted-foreground">
          Invoice for one package: <span className="font-medium text-foreground tabular-nums">{formatIdr(invoicePreview)}</span>
        </p>

        {editing && (
          <Alert>
            <Info aria-hidden />
            <AlertDescription>
              Existing invoices keep the rate they were issued at; a new student rate applies to new invoices. A new tutor
              rate applies to logbooks approved from now on, and a new tutor takes over upcoming lessons.
            </AlertDescription>
          </Alert>
        )}
      </FieldGroup>

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending && <Spinner />}
          {editing ? "Save changes" : "Create class"}
        </Button>
      </DialogFooter>
    </form>
  )
}
