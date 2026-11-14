import type { MouseEvent } from "react"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { cn } from "@/lib/utils"
import type { PageMeta } from "@/types/api"

interface DataPaginationProps {
  meta: PageMeta
  /** Real links, so a page can be opened in a new tab or shared. */
  hrefFor: (page: number) => string
  onPageChange: (page: number) => void
  className?: string
}

/** The pages to show: always the first, the last and the neighbours of the current one. */
function visiblePages(current: number, total: number): (number | "gap")[] {
  const pages = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total))
  const sorted = [...pages].sort((a, b) => a - b)
  return sorted.flatMap((page, i) => (i > 0 && page - sorted[i - 1] > 1 ? ["gap" as const, page] : [page]))
}

export function DataPagination({ meta, hrefFor, onPageChange, className }: DataPaginationProps) {
  const { page, pageSize, total, totalPages } = meta
  if (totalPages <= 1) return null

  const first = (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  const go = (target: number) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    onPageChange(target)
  }
  const edge = (disabled: boolean) =>
    disabled ? { "aria-disabled": true, tabIndex: -1, className: "pointer-events-none opacity-50" } : {}

  return (
    <div className={cn("flex flex-col items-center gap-3 sm:flex-row sm:justify-between", className)}>
      <p className="text-sm text-muted-foreground tabular-nums">
        Showing {first}–{last} of {total}
      </p>
      <Pagination className="mx-0 w-auto">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href={hrefFor(page - 1)} onClick={go(page - 1)} {...edge(page <= 1)} />
          </PaginationItem>
          {visiblePages(page, totalPages).map((item, i) =>
            item === "gap" ? (
              <PaginationItem key={`gap-${i}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item}>
                <PaginationLink href={hrefFor(item)} isActive={item === page} onClick={go(item)}>
                  {item}
                </PaginationLink>
              </PaginationItem>
            ),
          )}
          <PaginationItem>
            <PaginationNext href={hrefFor(page + 1)} onClick={go(page + 1)} {...edge(page >= totalPages)} />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
