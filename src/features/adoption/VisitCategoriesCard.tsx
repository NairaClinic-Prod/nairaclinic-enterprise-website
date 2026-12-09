"use client"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BrandLoader } from "@/components/BrandLoader"
import { EmptyState } from "@/components/common/EmptyState"
import { ProgressBar } from "@/components/common/ProgressBar"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"
import type { BarTone } from "@/lib/tones"

const BAR_TONES: BarTone[] = ["primary", "container", "outline", "accent"]

export function VisitCategoriesCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const categories = data?.adoption.topCategories ?? []
  const quarterVisits = data?.summary.quarterVisits ?? 0
  const quarter = `Q${Math.floor(new Date().getMonth() / 3) + 1}`
  const max = categories.reduce((n, c) => Math.max(n, c.visits), 0)

  return (
    <Card className="h-full justify-between gap-gutter-lg lg:col-span-2">
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>Top de-identified visit categories</CardTitle>
          <CardDescription>Aggregated population health drivers across your organization</CardDescription>
        </div>
        {!isLoading && categories.length ? (
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {quarterVisits.toLocaleString("en-NG")} {quarter} visits
          </span>
        ) : null}
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading categories…" />
      ) : !categories.length ? (
        <EmptyState
          icon="pie_chart"
          title="No visit data yet"
          text="Category breakdowns appear once completed consultations flow in from your care providers."
        />
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {categories.map((c, i) => (
            <div key={c.category} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface">
                  {c.category}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {c.visits} visit{c.visits === 1 ? "" : "s"}{c.qoqPct === null ? "" : ` · ${c.qoqPct > 0 ? "+" : ""}${c.qoqPct.toFixed(1)}% QoQ`}
                </span>
              </div>
              <ProgressBar value={max ? Math.round((c.visits / max) * 100) : 0} tone={BAR_TONES[i % BAR_TONES.length]!} size="lg" />
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
