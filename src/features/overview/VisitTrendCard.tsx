"use client"

import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BrandLoader } from "@/components/BrandLoader"
import { Badge } from "@/components/ui/badge"
import { EmptyState } from "@/components/common/EmptyState"
import { LensCard } from "@/features/overview/LensCard"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"

export function VisitTrendCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const months = data?.summary.sixMonth ?? []
  const total = months.reduce((n, m) => n + m.visits, 0)
  const max = months.reduce((n, m) => Math.max(n, m.visits), 0)
  const growth = data?.summary.sixMonthGrowthPct ?? null

  return (
    <LensCard
      groups={["hr", "finance", "leadership"]}
      className="justify-between gap-gutter-md"
    >
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>Visit volume trend</CardTitle>
          <CardDescription>
            Monthly visits{months.length ? ` (${months[0]!.label} – ${months[months.length - 1]!.label})` : ""}
          </CardDescription>
        </div>
        {isLoading || growth === null ? null : (
          <Badge variant={growth < 0 ? "warning" : "success"}>
            {growth > 0 ? "+" : ""}{growth.toFixed(1)}% 6M
          </Badge>
        )}
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading visit trend…" />
      ) : !total ? (
        <EmptyState
          icon="trending_up"
          title="No visit history yet"
          text="Monthly visit bars appear once your team starts using covered care."
        />
      ) : (
        <div>
          <div className="flex items-stretch gap-gutter-sm" role="img" aria-label={`Monthly visits: ${months.map((m) => `${m.label} ${m.visits}`).join(", ")}`}>
            {months.map((m) => (
              <div key={m.month} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">{m.visits}</span>
                <div className="flex h-28 w-full items-end justify-center">
                  <div
                    className={`w-full max-w-10 rounded-t-md ${m.current ? "bg-accent" : "bg-light-primary"}`}
                    style={{ height: `${max ? Math.max(6, Math.round((m.visits / max) * 100)) : 0}%` }}
                  />
                </div>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {m.label}{m.current ? "*" : ""}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 font-body text-body-sm text-light-on-surface-variant">*Current month is still in progress.</p>
        </div>
      )}
    </LensCard>
  )
}
