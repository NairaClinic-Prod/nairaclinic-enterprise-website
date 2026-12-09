"use client"

import { Credit } from "@/components/common/CreditMark"
import { BrandLoader } from "@/components/BrandLoader"
import { Badge } from "@/components/ui/badge"
import { LensCard } from "@/features/overview/LensCard"
import { useEnterpriseAnalytics, useEnterpriseDashboard } from "@/hooks/use-enterprise-queries"

function formatPct(value: number | null): string {
  if (value === null) return "—"
  const sign = value > 0 ? "+" : ""
  return `${sign}${value.toFixed(1)}%`
}

function UtilizationCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const s = data?.summary

  return (
    <LensCard groups={["hr", "leadership"]} className="justify-between gap-gutter-md">
      <div className="flex items-start justify-between gap-gutter-sm">
        <span className="font-label text-label-md text-light-on-surface-variant">Active employee utilization</span>
        {isLoading ? null : (
          <Badge variant={s && (s.quarterGrowthPct ?? 0) < 0 ? "warning" : "success"}>
            {s?.quarterGrowthPct === null || s?.quarterGrowthPct === undefined ? "new" : `${formatPct(s.quarterGrowthPct)} vs last quarter`}
          </Badge>
        )}
      </div>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading utilization…" />
      ) : (
        <>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {(s?.utilizationPct ?? 0).toFixed(1)}%
            </span>
            <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
              {(s?.activeQuarter ?? 0).toLocaleString("en-NG")} / {(s?.utilizationBase ?? 0).toLocaleString("en-NG")} seats
            </span>
          </div>
          <div className="grid grid-cols-3 gap-gutter-md border-t border-border pt-gutter-md">
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">Virtual visits (quarter)</p>
              <p className="mt-1 font-title text-title-md text-light-on-surface tabular-nums">
                {(s?.quarterVisits ?? 0).toLocaleString("en-NG")}
              </p>
            </div>
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">Median wait time</p>
              <p className="mt-1 font-title text-title-md text-light-on-surface tabular-nums">
                {s?.medianWaitMins === null || s?.medianWaitMins === undefined ? "—" : `${s.medianWaitMins} min`}
              </p>
            </div>
            <div>
              <p className="font-body text-body-sm text-light-on-surface-variant">Employee CSAT</p>
              <p className="mt-1 font-title text-title-md text-light-on-surface tabular-nums">
                {s?.csatAvg === null || s?.csatAvg === undefined ? "—" : `${s.csatAvg.toFixed(1)} / 5.0`}
              </p>
            </div>
          </div>
        </>
      )}
    </LensCard>
  )
}

function CreditBalanceCard() {
  const { data: dashboard, isLoading: dashboardLoading } = useEnterpriseDashboard()
  const { data: analytics, isLoading: analyticsLoading } = useEnterpriseAnalytics()
  const isLoading = dashboardLoading || analyticsLoading
  const balance = dashboard?.credit.balanceKobo ?? 0
  const buckets = analytics?.buckets ?? []

  return (
    <LensCard groups={["finance", "leadership"]} className="justify-between gap-gutter-md">
      <span className="font-label text-label-md text-light-on-surface-variant">Credit balance</span>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading credit…" />
      ) : (
        <>
          <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
            <Credit value={Math.round(balance / 100)} />
          </span>
          <div className="grid grid-cols-2 gap-gutter-md border-t border-border pt-gutter-md sm:grid-cols-4">
            {buckets.map((b) => (
              <div key={b.bucket}>
                <p className="truncate font-body text-body-sm text-light-on-surface-variant">{b.label}</p>
                <p className="mt-1 font-title text-title-md text-light-on-surface tabular-nums">
                  <Credit value={Math.round(b.creditKobo / 100)} />
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </LensCard>
  )
}

export function HeroCards() {
  return (
    <section aria-label="Executive summary" className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-2">
      <UtilizationCard />
      <CreditBalanceCard />
    </section>
  )
}
