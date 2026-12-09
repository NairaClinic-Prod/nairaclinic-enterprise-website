"use client"

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BrandLoader } from "@/components/BrandLoader"
import { EmptyState } from "@/components/common/EmptyState"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"

export function ResolutionOutcomesCard() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const d = data?.adoption.dispositions
  const quarterVisits = data?.summary.quarterVisits ?? 0

  const rows = d
    ? [
        { label: "Resolved virtually", value: `${d.resolvedPct.toFixed(1)}%`, tone: "text-light-primary" },
        { label: "In-network specialist referral", value: `${d.specialistPct.toFixed(1)}%`, tone: null },
        { label: "Outpatient lab / imaging", value: `${d.labPct.toFixed(1)}%`, tone: null },
      ]
    : []

  return (
    <Card className="h-full justify-between gap-gutter-md">
      <CardHeader>
        <CardTitle>Care resolution outcomes</CardTitle>
        <CardDescription>Clinical disposition after virtual consult</CardDescription>
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading outcomes…" />
      ) : !d || !quarterVisits ? (
        <EmptyState
          icon="monitoring"
          title="No outcomes data yet"
          text="Resolution outcomes appear once this quarter's visits resolve."
        />
      ) : (
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex flex-col">
            {rows.map((r) => (
              <div key={r.label} className="flex items-center justify-between gap-2 border-b border-border py-2.5 last:border-b-0">
                <span className="font-body text-body-md text-light-on-surface">{r.label}</span>
                <span className={`font-mono text-mono-md tabular-nums ${r.tone ?? "text-light-on-surface"}`}>
                  {r.value}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-2 border-b border-border py-2.5 last:border-b-0">
              <span className="font-body text-body-md text-light-on-surface">Escalated to ER / urgent</span>
              <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">—</span>
            </div>
          </div>
          <div className="rounded-xl bg-light-surface-container-low p-gutter-md">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface">HIPAA privacy threshold</span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">Enforced</span>
            </div>
            <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
              Categories with fewer than 25 members are suppressed from department breakouts.
            </p>
          </div>
        </div>
      )}
    </Card>
  )
}
