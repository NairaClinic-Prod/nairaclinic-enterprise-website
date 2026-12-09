import { Metric } from "@/components/common/Metric"
import { Credit } from "@/components/common/CreditMark"
import { Badge } from "@/components/ui/badge"
import { LensCard } from "@/features/overview/LensCard"
import { adoptionHero, creditHero } from "@/data/overview"
import { cn } from "@/lib/utils"

type HeroCardProps = {
  label: string
  value: string | number
  creditValue?: boolean
  detail?: string
  badge?: string
  metrics: { label: string; value: string | number; tone?: "primary"; credit?: boolean }[]
  groups: ("hr" | "finance" | "leadership")[]
  metricsClass: string
}

function HeroCard({
  label,
  value,
  creditValue = false,
  detail,
  badge,
  metrics,
  groups,
  metricsClass,
}: HeroCardProps) {
  return (
    <LensCard groups={groups} className="justify-between gap-gutter-lg">
      <div className="flex items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {label}
          </span>
          <div className="flex items-center gap-gutter-sm">
            <span className="font-headline text-display-lg text-light-on-surface tabular-nums">
              {creditValue && typeof value === "number" ? <Credit value={value} /> : value}
            </span>
            {detail ? (
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                {detail}
              </span>
            ) : null}
          </div>
        </div>
        {badge ? (
          <Badge role="status" className="gap-1 py-1">
            {badge}
          </Badge>
        ) : null}
      </div>

      <div
        className={cn(
          "grid gap-gutter-md border-t border-border pt-gutter-md",
          metricsClass
        )}
      >
        {metrics.map((metric) => (
          <Metric key={metric.label} {...metric} />
        ))}
      </div>
    </LensCard>
  )
}

export function HeroCards() {
  return (
    <section
      aria-label="Executive summary"
      className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-2"
    >
      <HeroCard
        {...adoptionHero}
        groups={["hr", "leadership"]}
        metricsClass="grid-cols-3"
      />
      <HeroCard
        {...creditHero}
        creditValue
        groups={["finance", "leadership"]}
        metricsClass="grid-cols-2 xl:grid-cols-4"
      />
    </section>
  )
}
