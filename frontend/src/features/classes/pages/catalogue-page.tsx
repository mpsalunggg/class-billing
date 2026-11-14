import { LayoutGrid } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { Skeleton } from "@/components/ui/skeleton"
import { useMyEnrollments } from "@/features/students"
import { formatHours, formatIdr } from "@/lib/format"
import { notifyError } from "@/lib/notify"
import { ROUTES } from "@/lib/routes"
import type { CatalogueClass } from "../api/classes.api"
import { CatalogueCard } from "../components/catalogue-card"
import { useCatalogue, useEnroll } from "../hooks/use-catalogue"

export function CataloguePage() {
  const catalogue = useCatalogue()
  const mine = useMyEnrollments()
  const enroll = useEnroll()
  const navigate = useNavigate()
  const [choosing, setChoosing] = useState<CatalogueClass | null>(null)

  const enrolledIn = new Set(mine.data?.map((enrollment) => enrollment.class.id))

  return (
    <div className="space-y-6">
      <PageHeader
        title="Find a class"
        description="Enrolling reserves your seat and gives you an invoice for one package. The schedule opens once the admin confirms your payment."
      />

      {catalogue.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy aria-label="Loading">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-52 rounded-lg" />
          ))}
        </div>
      ) : catalogue.isError ? (
        <ErrorState error={catalogue.error} onRetry={() => void catalogue.refetch()} />
      ) : catalogue.data.length === 0 ? (
        <EmptyState icon={LayoutGrid} title="No classes yet" description="Classes appear here once the admin creates them." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {catalogue.data.map((item) => (
            <CatalogueCard key={item.id} item={item} enrolled={enrolledIn.has(item.id)} onEnroll={setChoosing} />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={choosing !== null}
        onOpenChange={(open) => !open && setChoosing(null)}
        title={`Enroll in ${choosing?.name}?`}
        description={
          choosing &&
          `Your seat is reserved straight away and you get an invoice for ${formatIdr(choosing.packagePrice)} (${formatHours(choosing.packageHours)}). Lessons and logbooks open once it's paid.`
        }
        confirmLabel="Reserve my seat"
        pending={enroll.isPending}
        onConfirm={() =>
          choosing &&
          enroll.mutate(choosing.id, {
            onSuccess: () => {
              setChoosing(null)
              void navigate(ROUTES.student.home)
            },
            onError: (error) => {
              setChoosing(null)
              notifyError(error)
            },
          })
        }
      />
    </div>
  )
}
