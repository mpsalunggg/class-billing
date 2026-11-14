import { BookOpen, Plus } from "lucide-react"
import { useState } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Button } from "@/components/ui/button"
import type { ClassItem } from "../api/classes.api"
import { ClassFormDialog } from "../components/class-form-dialog"
import { ClassesTable } from "../components/classes-table"
import { useClasses } from "../hooks/use-classes"

type DialogState = { open: false } | { open: true; editing?: ClassItem }

export function ClassesPage() {
  const classes = useClasses()
  const [dialog, setDialog] = useState<DialogState>({ open: false })

  const newClass = (
    <Button onClick={() => setDialog({ open: true })}>
      <Plus aria-hidden />
      New class
    </Button>
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Classes"
        description="Rates are per hour. Student rates are visible to admins only."
        actions={newClass}
      />

      {classes.isPending ? (
        <TableSkeleton />
      ) : classes.isError ? (
        <ErrorState error={classes.error} onRetry={() => void classes.refetch()} />
      ) : classes.data.length === 0 ? (
        <EmptyState icon={BookOpen} title="No classes yet" description="Create a class to start enrolling students." action={newClass} />
      ) : (
        <ClassesTable classes={classes.data} onEdit={(cls) => setDialog({ open: true, editing: cls })} />
      )}

      <ClassFormDialog
        open={dialog.open}
        onOpenChange={(open) => !open && setDialog({ open: false })}
        editing={dialog.open ? dialog.editing : undefined}
      />
    </div>
  )
}
