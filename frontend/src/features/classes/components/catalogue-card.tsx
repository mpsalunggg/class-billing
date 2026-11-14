import { IconTile } from "@/components/shared/icon-tile"
import { Money } from "@/components/shared/money"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { formatHours } from "@/lib/format"
import { toneFor } from "@/lib/tone"
import { cn } from "@/lib/utils"
import type { CatalogueClass } from "../api/classes.api"

interface CatalogueCardProps {
  item: CatalogueClass
  enrolled: boolean
  onEnroll: (item: CatalogueClass) => void
}

export function CatalogueCard({ item, enrolled, onEnroll }: CatalogueCardProps) {
  const full = item.seatsLeft === 0
  const taken = item.capacity - item.seatsLeft

  return (
    <Card>
      <CardHeader className="flex items-center gap-3">
        <IconTile label={item.name} tone={toneFor(item.name)} />
        <div className="min-w-0 space-y-0.5">
          <CardTitle className="font-semibold">{item.name}</CardTitle>
          <CardDescription>with {item.tutorName}</CardDescription>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-2">
        {item.capacity <= 12 && (
          <div className="flex gap-1" aria-hidden>
            {Array.from({ length: item.capacity }, (_, seat) => (
              <span key={seat} className={cn("h-1.5 flex-1 rounded-full", seat < taken ? "bg-primary" : "bg-muted")} />
            ))}
          </div>
        )}
        <p className={cn("text-sm", full ? "text-destructive" : "text-muted-foreground")}>
          {full ? "No seats left" : `${item.seatsLeft} of ${item.capacity} seats left`}
        </p>
      </CardContent>

      <CardFooter className="items-end justify-between gap-4">
        <div>
          <p className="text-lg font-semibold">
            <Money amount={item.packagePrice} />
          </p>
          <p className="text-xs text-muted-foreground">for a {formatHours(item.packageHours)} package</p>
        </div>
        {enrolled ? (
          <Button variant="outline" disabled>
            Enrolled
          </Button>
        ) : (
          <Button disabled={full} onClick={() => onEnroll(item)}>
            {full ? "Class full" : "Enroll"}
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
