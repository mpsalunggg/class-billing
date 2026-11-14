import { Pencil } from "lucide-react"
import { Money } from "@/components/shared/money"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatHours } from "@/lib/format"
import type { ClassItem } from "../api/classes.api"

export function ClassesTable({ classes, onEdit }: { classes: ClassItem[]; onEdit: (cls: ClassItem) => void }) {
  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Class</TableHead>
            <TableHead>Seats</TableHead>
            <TableHead>Package</TableHead>
            <TableHead className="text-right">Student rate</TableHead>
            <TableHead className="text-right">Tutor rate</TableHead>
            <TableHead className="text-right">Margin / hour</TableHead>
            <TableHead className="w-12 pr-4" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {classes.map((cls) => {
            const full = cls.seatsTaken >= cls.capacity
            return (
              <TableRow key={cls.id}>
                <TableCell className="pl-4">
                  <p className="font-medium">{cls.name}</p>
                  <p className="text-xs text-muted-foreground">{cls.tutor.fullName}</p>
                </TableCell>
                <TableCell>
                  <span className="tabular-nums">
                    {cls.seatsTaken} of {cls.capacity}
                  </span>
                  {full && (
                    <Badge variant="secondary" className="ml-2">
                      Full
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="tabular-nums">{formatHours(cls.packageHours)}</TableCell>
                <TableCell className="text-right">
                  <Money amount={cls.studentRate ?? 0} />
                </TableCell>
                <TableCell className="text-right">
                  <Money amount={cls.tutorRate} />
                </TableCell>
                <TableCell className="text-right font-medium">
                  <Money amount={cls.marginPerHour ?? 0} />
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <Button variant="ghost" size="icon-sm" onClick={() => onEdit(cls)} aria-label={`Edit ${cls.name}`}>
                    <Pencil />
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Card>
  )
}
