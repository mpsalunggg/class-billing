import { Money } from "@/components/shared/money"
import { StatusBadge } from "@/components/shared/status-badge"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours, formatWibDate } from "@/lib/format"
import type { MyInvoice } from "../api/invoices.api"

export function MyInvoicesTable({ invoices }: { invoices: MyInvoice[] }) {
  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Invoice</TableHead>
            <TableHead>Class</TableHead>
            <TableHead>Package</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead className="pr-4">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => (
            <TableRow key={invoice.id}>
              <TableCell className="pl-4">
                <p className="font-medium tabular-nums">{invoice.number}</p>
                <p className="text-xs text-muted-foreground">Issued {formatWibDate(invoice.issuedAt)}</p>
              </TableCell>
              <TableCell>{invoice.class.name}</TableCell>
              <TableCell className="tabular-nums text-muted-foreground">
                {formatHours(invoice.hours)} × <Money amount={invoice.rate} />
              </TableCell>
              <TableCell className="text-right font-medium">
                <Money amount={invoice.amount} />
              </TableCell>
              <TableCell className="pr-4">
                <StatusBadge status={invoice.status} />
                {invoice.status === "paid" && invoice.paidAt && (
                  <p className="mt-1 text-xs text-muted-foreground">Paid {formatWibDate(invoice.paidAt)}</p>
                )}
                {invoice.status === "void" && invoice.voidReason && (
                  <p className="mt-1 max-w-56 text-xs text-muted-foreground">{invoice.voidReason}</p>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
