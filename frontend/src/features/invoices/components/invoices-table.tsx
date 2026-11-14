import { Money } from "@/components/shared/money"
import { StatusBadge } from "@/components/shared/status-badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours, formatWibDate, formatWibTime } from "@/lib/format"
import type { Invoice } from "../api/invoices.api"

interface InvoicesTableProps {
  invoices: Invoice[]
  onMarkPaid: (invoice: Invoice) => void
  onVoid: (invoice: Invoice) => void
}

export function InvoicesTable({ invoices, onMarkPaid, onVoid }: InvoicesTableProps) {
  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Invoice</TableHead>
            <TableHead>Student</TableHead>
            <TableHead>Package</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="pr-4 text-right">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="pl-4">
                <p className="font-medium tabular-nums">{invoice.number}</p>
                <p className="text-xs text-muted-foreground">Issued {formatWibDate(invoice.issuedAt)}</p>
              </TableCell>
              <TableCell>
                <p>{invoice.student.fullName}</p>
                <p className="text-xs text-muted-foreground">{invoice.class.name}</p>
              </TableCell>
              <TableCell className="tabular-nums text-muted-foreground">
                {formatHours(invoice.hours)} × <Money amount={invoice.rate} />
              </TableCell>
              <TableCell className="text-right font-medium">
                <Money amount={invoice.amount} />
              </TableCell>
              <TableCell>
                <StatusBadge status={invoice.status} />
                <StatusDetail invoice={invoice} />
              </TableCell>
              <TableCell className="pr-4">
                <div className="flex justify-end gap-2">
                  {invoice.status !== "void" && (
                    <Button variant="ghost" size="sm" onClick={() => onVoid(invoice)}>
                      Void
                    </Button>
                  )}
                  {invoice.status === "unpaid" && (
                    <Button size="sm" onClick={() => onMarkPaid(invoice)}>
                      Mark paid
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

function StatusDetail({ invoice }: { invoice: Invoice }) {
  if (invoice.status === "paid" && invoice.paidAt) {
    return (
      <p className="mt-1 text-xs text-muted-foreground">
        {formatWibDate(invoice.paidAt)}, {formatWibTime(invoice.paidAt)} WIB by {invoice.paidBy?.fullName}
      </p>
    )
  }
  if (invoice.status === "void" && invoice.voidReason) {
    return <p className="mt-1 max-w-56 text-xs text-muted-foreground">{invoice.voidReason}</p>
  }
  return null
}
