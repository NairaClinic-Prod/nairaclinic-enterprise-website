"use client"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BrandLoader } from "@/components/BrandLoader"
import { EmptyState } from "@/components/common/EmptyState"
import { ProgressBar } from "@/components/common/ProgressBar"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"

export function FunnelCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const funnel = data?.funnel
  const steps = funnel
    ? [
        { label: "Invited", value: funnel.invited, detail: "pending invites waiting on registration" },
        { label: "Covered", value: funnel.covered, detail: "active beneficiaries on the plan" },
        { label: "First visit", value: funnel.firstVisit, detail: "beneficiaries who used covered care" },
        { label: "Repeat care", value: funnel.repeat, detail: "beneficiaries with 2+ visits" },
      ]
    : []
  const top = steps[0]?.value ?? 0
  const hasFlow = steps.some((s) => s.value > 0)

  return (
    <Card className="justify-between gap-gutter-lg">
      <CardHeader>
        <div>
          <CardTitle>Employee adoption funnel</CardTitle>
          <CardDescription>Conversion from eligible seats to repeat virtual care</CardDescription>
        </div>
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={56} />
      ) : !hasFlow ? (
        <EmptyState
          icon="filter_alt"
          title="No funnel data yet"
          text="The funnel fills in once you invite employees and they start using covered care."
        />
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {steps.map((s) => (
            <div key={s.label} className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface">{s.label}</span>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums">{s.value}</span>
              </div>
              <ProgressBar value={top ? Math.round((s.value / top) * 100) : 0} tone="primary" size="lg" />
              <span className="font-body text-body-sm text-light-on-surface-variant">{s.detail}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
