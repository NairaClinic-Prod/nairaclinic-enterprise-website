"use client"

import { Credit } from "@/components/common/CreditMark"
import { ProgressBar } from "@/components/common/ProgressBar"
import { CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LensCard } from "@/features/overview/LensCard"
import { useEnterpriseBilling } from "@/hooks/use-enterprise-queries"
import type { BarTone } from "@/lib/tones"

const BAR_TONES: BarTone[] = ["primary", "container", "outline", "accent"]

export function SpendBreakdownCard() {
  const { data, isLoading } = useEnterpriseBilling(1, 100)
  const groups = new Map<string, number>()
  for (const t of data?.transactions ?? []) {
    if (t.kind !== "spend" || t.status !== "posted") continue
    const label = t.service?.trim() || "General"
    groups.set(label, (groups.get(label) ?? 0) + Math.abs(t.creditKobo))
  }
  const total = [...groups.values()].reduce((n, v) => n + v, 0)
  const items = [...groups.entries()]
    .map(([label, amount], i) => ({ label, amount, share: total ? (amount / total) * 100 : 0, bar: BAR_TONES[i % BAR_TONES.length]! }))
    .sort((a, b) => b.amount - a.amount)

  return (
    <LensCard groups={["finance", "leadership"]} className="justify-between gap-gutter-md">
      <CardHeader>
        <CardTitle>Spend breakdown</CardTitle>
        <CardDescription>Posted credit spend by service</CardDescription>
      </CardHeader>

      {isLoading ? (
        <span className="mx-auto block size-8 animate-spin rounded-full border-2 border-light-outline-variant border-t-light-primary" aria-label="Loading spend…" role="status" />
      ) : !items.length ? (
        <p className="py-6 text-center font-body text-body-sm text-light-on-surface-variant">
          No spend yet. Service totals appear here once credit is used.
        </p>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {items.map((item) => (
            <div key={item.label} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-md text-light-on-surface">
                  {item.label}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {item.share.toFixed(1)}% · <Credit value={Math.round(item.amount / 100)} />
                </span>
              </div>
              <ProgressBar value={Math.round(item.share)} tone={item.bar} size="lg" />
            </div>
          ))}
        </div>
      )}
    </LensCard>
  )
}
