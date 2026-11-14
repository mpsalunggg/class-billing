import { Receipt } from "lucide-react"
import { useState } from "react"
import { useSearchParams } from "react-router"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { ReasonDialog } from "@/components/shared/reason-dialog"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatIdr } from "@/lib/format"
import { notifyError } from "@/lib/notify"
import type { Invoice } from "../api/invoices.api"
import { InvoicesTable } from "../components/invoices-table"
import { useInvoices, useMarkPaid, useVoidInvoice } from "../hooks/use-invoices"

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "void", label: "Void" },
] as const

type Filter = (typeof FILTERS)[number]["value"]

function isFilter(value: string | null): value is Filter {
  return FILTERS.some((filter) => filter.value === value)
}

export function InvoicesPage() {
  const [params, setParams] = useSearchParams()
  const status = params.get("status")
  const filter: Filter = isFilter(status) ? status : "all"
  const invoices = useInvoices(filter === "all" ? undefined : filter)

  const markPaid = useMarkPaid()
  const voidInvoice = useVoidInvoice()
  const [paying, setPaying] = useState<Invoice | null>(null)
  const [voiding, setVoiding] = useState<Invoice | null>(null)

  const setFilter = (value: Filter) => setParams(value === "all" ? {} : { status: value }, { replace: true })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Payment is simulated: when a student has paid, mark the invoice paid. A paid invoice can be voided with a reason, never edited."
      />

      <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
        <TabsList>
          {FILTERS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {invoices.isPending ? (
        <TableSkeleton />
      ) : invoices.isError ? (
        <ErrorState error={invoices.error} onRetry={() => void invoices.refetch()} />
      ) : invoices.data.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={filter === "all" ? "No invoices yet" : `No ${filter} invoices`}
          description="Invoices appear here when a student enrolls or you issue a renewal."
        />
      ) : (
        <InvoicesTable invoices={invoices.data} onMarkPaid={setPaying} onVoid={setVoiding} />
      )}

      <ConfirmDialog
        open={paying !== null}
        onOpenChange={(open) => !open && setPaying(null)}
        title={`Mark ${paying?.number} as paid?`}
        description={
          paying &&
          `${paying.student.fullName}, ${formatIdr(paying.amount)}. ${paying.student.fullName.split(" ")[0]} gets access to the class schedule and approved logbooks straight away. Your name and the time are recorded.`
        }
        confirmLabel="Mark paid"
        pending={markPaid.isPending}
        onConfirm={() =>
          paying && markPaid.mutate(paying.id, { onSuccess: () => setPaying(null), onError: notifyError })
        }
      />

      <ReasonDialog
        open={voiding !== null}
        onOpenChange={(open) => !open && setVoiding(null)}
        title={`Void ${voiding?.number}?`}
        description="A voided invoice can't be paid or restored. If it was paid, the student loses the hours it added; if it was unpaid, their seat is freed."
        label="Reason"
        placeholder="Visible to the student"
        submitLabel="Void invoice"
        onSubmit={(reason) => voidInvoice.mutateAsync({ id: voiding?.id ?? "", reason })}
      />
    </div>
  )
}
