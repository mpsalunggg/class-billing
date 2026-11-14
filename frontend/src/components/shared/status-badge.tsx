import { Badge } from "@/components/ui/badge"

type Variant = "success" | "warning" | "destructive" | "secondary" | "outline"

const STATUSES: Record<string, { label: string; variant: Variant }> = {
  // invoices
  unpaid: { label: "Unpaid", variant: "warning" },
  paid: { label: "Paid", variant: "success" },
  void: { label: "Void", variant: "secondary" },
  // enrollments
  pending: { label: "Pending payment", variant: "warning" },
  active: { label: "Active", variant: "success" },
  // lessons
  scheduled: { label: "Scheduled", variant: "outline" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  // logbooks
  draft: { label: "Draft", variant: "outline" },
  submitted: { label: "Waiting for review", variant: "warning" },
  changes_requested: { label: "Changes requested", variant: "destructive" },
  approved: { label: "Approved", variant: "success" },
}

export type Status = keyof typeof STATUSES

export function StatusBadge({ status }: { status: Status }) {
  const { label, variant } = STATUSES[status] ?? { label: status, variant: "outline" }
  return <Badge variant={variant}>{label}</Badge>
}
