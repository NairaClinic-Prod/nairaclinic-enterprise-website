import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { usageTiers } from "@/data/eligibility"

export function UsageTiers() {
  return (
    <section
      aria-label="Employee usage tiers"
      className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3"
    >
      {usageTiers.map((tier) => (
        <Card key={tier.label} className="h-full justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {tier.label}
          </span>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {tier.value}
            </span>
            <Badge variant={tier.badgeTone}>{tier.badge}</Badge>
          </div>
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {tier.detail}
          </p>
        </Card>
      ))}
    </section>
  )
}
