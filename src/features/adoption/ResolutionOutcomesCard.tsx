"use client"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BrandLoader } from "@/components/BrandLoader"
import { Credit } from "@/components/common/CreditMark"
import { Metric } from "@/components/common/Metric"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"

export function ResolutionOutcomesCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const outcomes = data?.outcomes
  const total = (outcomes?.completedVisits ?? 0) + (outcomes?.refundedVisits ?? 0)

  return (
    <Card className="h-full justify-between gap-gutter-md">
      <CardHeader>
        <CardTitle>Care resolution outcomes</CardTitle>
        <CardDescription>How employee cases resolve, de-identified</CardDescription>
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={56} />
      ) : !total ? (
        <div className="py-6 text-center font-body text-body-sm text-light-on-surface-variant">
          No completed visits yet. Outcomes appear once care is used.
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          <div>
            <span className="font-label text-label-md text-light-on-surface-variant">Completed visits</span>
            <div className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {outcomes!.completedVisits.toLocaleString("en-NG")}
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              <Credit value={Math.round(outcomes!.completedKobo / 100)} /> credit used
            </span>
          </div>
          <div className="grid grid-cols-2 gap-gutter-md">
            <Metric
              label="Resolution rate"
              value={`${total ? Math.round((outcomes!.completedVisits / total) * 100) : 0}%`}
              tone="primary"
            />
            <Metric
              label="Reversed"
              value={String(outcomes!.refundedVisits)}
              tone={outcomes!.refundedVisits ? "default" : "primary"}
            />
          </div>
          {outcomes!.refundedVisits ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {outcomes!.refundedVisits} cancelled visit{outcomes!.refundedVisits === 1 ? " was" : "s were"} refunded back
              to credit (<Credit value={Math.round(outcomes!.refundedKobo / 100)} />).
            </p>
          ) : null}
        </div>
      )}
    </Card>
  )
}
