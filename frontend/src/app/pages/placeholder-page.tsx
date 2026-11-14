import { Hammer } from "lucide-react"
import { useLocation } from "react-router"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { findNavItem } from "../layouts/nav-items"

// Temporary: replaced by each feature's page in TODO §3–5.
export function PlaceholderPage() {
  const { pathname } = useLocation()
  const item = findNavItem(pathname)

  return (
    <div className="space-y-8">
      <PageHeader title={item?.label ?? "Page"} description={item?.description} />
      <EmptyState icon={Hammer} title="Not available yet" description="This part of the app is still being built." />
    </div>
  )
}
