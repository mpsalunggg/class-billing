import { ChevronRight } from "lucide-react"
import { Link } from "react-router"
import { StatusBadge } from "@/components/shared/status-badge"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatMonth } from "@/lib/format"
import { ROUTES } from "@/lib/routes"
import type { LogbookSummary } from "../api/logbooks.api"

export function LogbooksTable({ logbooks }: { logbooks: LogbookSummary[] }) {
  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Month</TableHead>
            <TableHead>Class</TableHead>
            <TableHead className="text-right">Entries</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-12 pr-4" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {logbooks.map((logbook) => (
            <TableRow key={logbook.id} className="relative">
              <TableCell className="pl-4 font-medium">
                {/* The whole row is the link target; this anchor gives it a name for screen readers. */}
                <Link to={ROUTES.admin.logbook(logbook.id)} className="after:absolute after:inset-0 focus-visible:outline-none">
                  {formatMonth(logbook.month)}
                </Link>
              </TableCell>
              <TableCell>{logbook.class.name}</TableCell>
              <TableCell className="text-right tabular-nums">{logbook.entryCount}</TableCell>
              <TableCell>
                <StatusBadge status={logbook.status} />
              </TableCell>
              <TableCell className="pr-4 text-right text-muted-foreground">
                <ChevronRight className="ml-auto size-4" aria-hidden />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
