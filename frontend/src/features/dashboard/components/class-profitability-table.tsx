import { Money } from "@/components/shared/money"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import type { ClassProfit } from "../api/dashboard.api"

export function ClassProfitabilityTable({ classes }: { classes: ClassProfit[] }) {
  return (
    <Card className="gap-0 pb-0" aria-labelledby="class-profitability">
      <CardHeader className="border-b">
        <CardTitle id="class-profitability" className="font-semibold">
          Class profitability
        </CardTitle>
        <CardDescription>All time, from paid invoices and approved logbooks.</CardDescription>
      </CardHeader>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-4">Class</TableHead>
            <TableHead className="text-right">Students paid</TableHead>
            <TableHead className="text-right">Tutor earned</TableHead>
            <TableHead className="pr-4 text-right">Margin</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {classes.map((cls) => (
            <TableRow key={cls.classId}>
              <TableCell className="pl-4">
                <p className="font-medium">{cls.name}</p>
                <p className="text-xs text-muted-foreground">{cls.tutorName}</p>
              </TableCell>
              <TableCell className="text-right">
                <Money amount={cls.paidIn} />
              </TableCell>
              <TableCell className="text-right">
                <Money amount={cls.tutorEarned} />
              </TableCell>
              <TableCell className={cn("pr-4 text-right font-semibold", cls.margin < 0 && "text-destructive")}>
                <Money amount={cls.margin} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}
