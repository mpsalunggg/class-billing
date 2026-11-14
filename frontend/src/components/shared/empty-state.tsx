import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import emptyImage from "@/assets/status/empty.png"
import forbiddenImage from "@/assets/status/forbidden.png"
import notFoundImage from "@/assets/status/not-found.png"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { cn } from "@/lib/utils"

const ILLUSTRATIONS = {
  empty: emptyImage,
  "not-found": notFoundImage,
  forbidden: forbiddenImage,
}

export type Illustration = keyof typeof ILLUSTRATIONS

type EmptyStateProps = {
  title: string
  description?: string
  action?: ReactNode
  className?: string
} & ({ illustration: Illustration; icon?: never } | { icon: LucideIcon; illustration?: never })

export function EmptyState({ icon: Icon, illustration, title, description, action, className }: EmptyStateProps) {
  return (
    <Empty className={cn("py-12", className)}>
      <EmptyHeader>
        {illustration ? (
          // Decorative: the title says what happened.
          <img src={ILLUSTRATIONS[illustration]} alt="" className="mb-1 size-36 select-none" draggable={false} />
        ) : (
          Icon && (
            <EmptyMedia variant="icon">
              <Icon aria-hidden />
            </EmptyMedia>
          )
        )}
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}
