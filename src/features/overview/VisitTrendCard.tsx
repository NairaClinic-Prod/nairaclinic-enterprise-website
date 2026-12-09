"use client"

import { Credit } from "@/components/common/CreditMark"
import { EmptyState } from "@/components/common/EmptyState"
import { ProgressBar } from "@/components/common/ProgressBar"
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BrandLoader } from "@/components/BrandLoader"
import { LensCard } from "@/features/overview/LensCard"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"
import type { BarTone } from "@/lib/tones"

const BAR_TONES: BarTone[] = ["primary", "container", "outline", "accent"]

export function VisitTrendCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const months = (data?.monthly ?? []).filter((m) => m.visits > 0)
  const max = months.reduce((n, m) => Math.max(n, m.visits), 0)

  return (
    <LensCard
      groups={["hr", "finance", "leadership"]}
      className="justify-between gap-gutter-md"
    >
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>Visit trend</CardTitle>
          <CardDescription>Completed visits per month this year</CardDescription>
        </div>
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={56} />
      ) : !months.length ? (
        <EmptyState
          icon="trending_up"
          title="No visit history yet"
          text="Monthly visit bars appear once your team starts using covered care."
        />
      ) : (
        <div className="flex flex-col gap-gutter-sm">
          {months.map((m, i) => (
            <div key={m.month} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface">
                  {m.label}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {m.visits} visit{m.visits === 1 ? "" : "s"} · <Credit value={Math.round(m.creditKobo / 100)} />
                </span>
              </div>
              <ProgressBar value={max ? Math.round((m.visits / max) * 100) : 0} tone={BAR_TONES[i % BAR_TONES.length]!} size="lg" />
            </div>
          ))}
        </div>
      )}
    </LensCard>
  )
}
