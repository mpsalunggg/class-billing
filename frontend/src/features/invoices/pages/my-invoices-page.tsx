import { Receipt } from "lucide-react"
import { DataPagination } from "@/components/shared/data-pagination"
import { EmptyState } from "@/components/shared/empty-state"
import { ErrorState } from "@/components/shared/error-state"
import { PageHeader } from "@/components/shared/page-header"
import { PageOutOfRange } from "@/components/shared/page-out-of-range"
import { TableSkeleton } from "@/components/shared/table-skeleton"
import { usePageParam } from "@/lib/use-page-param"
import { MyInvoicesTable } from "../components/my-invoices-table"
import { useMyInvoices } from "../hooks/use-invoices"

export function MyInvoicesPage() {
  const { page, setPage, hrefFor } = usePageParam()
  const invoices = useMyInvoices(page)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Each invoice is one package of hours at the rate on the day it was issued. The admin marks it paid once your payment arrives."
      />

      {invoices.isPending ? (
        <TableSkeleton />
      ) : invoices.isError ? (
        <ErrorState error={invoices.error} onRetry={() => void invoices.refetch()} />
      ) : invoices.data.items.length === 0 && invoices.data.meta.total > 0 ? (
        <PageOutOfRange onFirstPage={() => setPage(1)} />
      ) : invoices.data.items.length === 0 ? (
        <EmptyState icon={Receipt} title="No invoices yet" description="You get one when you enroll in a class." />
      ) : (
        <div className="space-y-4">
          <MyInvoicesTable invoices={invoices.data.items} />
          <DataPagination meta={invoices.data.meta} hrefFor={hrefFor} onPageChange={setPage} />
        </div>
      )}
    </div>
  )
}
