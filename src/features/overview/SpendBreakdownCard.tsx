"use client"

import { Credit } from "@/components/common/CreditMark"
import { BrandLoader } from "@/components/BrandLoader"
import { ProgressBar } from "@/components/common/ProgressBar"
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LensCard } from "@/features/overview/LensCard"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"
import type { BarTone } from "@/lib/tones"

const BAR_TONES: BarTone[] = ["primary", "container", "outline", "accent"]

export function SpendBreakdownCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const buckets = data?.buckets ?? []
  const total = buckets.reduce((n, b) => n + b.creditKobo, 0)

  return (
    <LensCard groups={["finance", "leadership"]} className="justify-between gap-gutter-md">
      <CardHeader>
        <CardTitle>Spend breakdown</CardTitle>
        <CardDescription>Where this quarter&apos;s program spend is going</CardDescription>
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={56} label="Loading spend…" />
      ) : !total ? (
        <p className="py-6 text-center font-body text-body-sm text-light-on-surface-variant">
          No spend yet. Service totals appear here once credit is used.
        </p>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {buckets.map((b, i) => (
            <div key={b.bucket} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface">
                  {b.label}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {((b.creditKobo / total) * 100).toFixed(1)}% · <Credit value={Math.round(b.creditKobo / 100)} />
                </span>
              </div>
              <ProgressBar value={Math.round((b.creditKobo / total) * 100)} tone={BAR_TONES[i % BAR_TONES.length]!} size="lg" />
            </div>
          ))}
        </div>
      )}
    </LensCard>
  )
}
