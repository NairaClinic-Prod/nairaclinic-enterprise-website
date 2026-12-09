"use client"

import { BrandLoader } from "@/components/BrandLoader"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/common/EmptyState"
import { ProgressBar } from "@/components/common/ProgressBar"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"

const STEP_TONE = ["primary", "container", "outline", "accent"] as const

export function FunnelCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const steps = data?.adoption.funnel ?? []
  const top = steps[0]?.value ?? 0
  const retention = data?.adoption.repeatRetentionPct ?? 0
  const invited = data?.adoption.invitedPending ?? 0
  const hasFlow = steps.some((s) => s.value > 0)

  return (
    <Card className="justify-between gap-gutter-lg">
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>Employee adoption funnel</CardTitle>
          <CardDescription>Conversion from eligible seats to repeat virtual care</CardDescription>
        </div>
        {!isLoading && hasFlow ? (
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {retention.toFixed(1)}% repeat retention
          </span>
        ) : null}
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading funnel…" />
      ) : !hasFlow ? (
        <EmptyState
          icon="filter_alt"
          title="No funnel data yet"
          text="The funnel fills in once you enroll employees and they start using covered care."
        />
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {steps.map((s, i) => (
            <div key={s.step} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface">
                  {s.step}. {s.label}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {s.value.toLocaleString("en-NG")} · {top ? ((s.value / top) * 100).toFixed(1) : "0.0"}%
                </span>
              </div>
              <ProgressBar value={top ? Math.round((s.value / top) * 100) : 0} tone={STEP_TONE[i % STEP_TONE.length]!} size="lg" />
            </div>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-border pt-gutter-md">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {invited > 0
                ? `${invited.toLocaleString("en-NG")} invited employee${invited === 1 ? " has" : "s have"} not activated an account yet.`
                : "Every invited employee has activated."}
            </p>
            <span className="font-mono text-mono-sm text-light-primary tabular-nums">
              Target: {(data?.summary.activationTargetPct ?? 95).toFixed(0)}% activation
            </span>
          </div>
        </div>
      )}
    </Card>
  )
}
