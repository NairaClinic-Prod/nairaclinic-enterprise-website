import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { kpis } from "@/data/adoption"

export function KpiStrip() {
  return (
    <section
      aria-label="Utilization and engagement key metrics"
      className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 xl:grid-cols-4"
    >
      {kpis.map((kpi) => (
        <Card key={kpi.label} className="h-full justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {kpi.label}
          </span>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {kpi.value}
            </span>
            <Badge variant={kpi.badgeTone}>{kpi.badge}</Badge>
          </div>
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {kpi.detail}
          </p>
        </Card>
      ))}
    </section>
  )
}
