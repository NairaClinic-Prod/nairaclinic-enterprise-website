"use client"

import { Badge } from "@/components/ui/badge"
import { BrandLoader } from "@/components/BrandLoader"
import { Card } from "@/components/ui/card"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"

function growthBadge(value: number | null): { text: string; tone: "success" | "warning" | "neutral" } {
  if (value === null) return { text: "new", tone: "neutral" }
  return { text: `${value > 0 ? "+" : ""}${value.toFixed(1)}%`, tone: value < 0 ? "warning" : "success" }
}

export function KpiStrip() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const a = data?.adoption
  const s = data?.summary
  const seats = s?.seats ?? s?.covered ?? 0
  const quarter = `Q${Math.floor(new Date().getMonth() / 3) + 1}`

  const activation = growthBadge(a?.activationGrowth ?? null)
  const repeat = growthBadge(a?.repeatGrowth ?? null)

  const kpis = [
    {
      label: "Account activation rate",
      value: isLoading ? "…" : `${(a?.activationPct ?? 0).toFixed(1)}%`,
      badge: activation.text,
      badgeTone: activation.tone,
      detail: isLoading ? "…" : `${(s?.covered ?? 0).toLocaleString("en-NG")} / ${seats.toLocaleString("en-NG")} seats`,
    },
    {
      label: "Repeat visit rate",
      value: isLoading ? "…" : `${(a?.repeatPct ?? 0).toFixed(1)}%`,
      badge: repeat.text,
      badgeTone: repeat.tone,
      detail: isLoading ? "…" : `${(a?.repeatCount ?? 0).toLocaleString("en-NG")} members with 2+ visits`,
    },
    {
      label: "Visits per active member",
      value: isLoading ? "…" : (a?.visitsPerActive ?? 0).toFixed(2),
      badge: s?.csatAvg == null ? "no ratings" : `${s.csatAvg.toFixed(1)} CSAT`,
      badgeTone: "neutral" as const,
      detail: isLoading ? "…" : `${(s?.quarterVisits ?? 0).toLocaleString("en-NG")} total ${quarter} visits`,
    },
    {
      label: "Monthly portal logins",
      value: isLoading ? "…" : `${(a?.portalPct ?? 0).toFixed(1)}%`,
      badge: s?.medianWaitMins == null ? "no waits yet" : `${s.medianWaitMins}m wait`,
      badgeTone: "neutral" as const,
      detail: isLoading ? "…" : `${(a?.portalCount ?? 0).toLocaleString("en-NG")} active app users`,
    },
  ]

  if (isLoading) {
    return (
      <section aria-label="Utilization and engagement key metrics">
        <Card className="items-center">
          <BrandLoader overlay={false} size={48} label="Loading metrics…" />
        </Card>
      </section>
    )
  }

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
