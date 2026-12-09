"use client"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { useEnterpriseRoster } from "@/hooks/use-enterprise-queries"

export function KpiStrip() {
  const { data: staff, isLoading } = useEnterpriseRoster()
  const list = staff ?? []
  const active = list.filter((m) => m.membershipActive && m.accountActive)
  const with2fa = active.filter((m) => m.twoFactorEnabled)
  const locked = list.filter((m) => m.locked)
  const coverage = active.length ? Math.round((with2fa.length / active.length) * 100) : 0

  const kpis = [
    { label: "Staff on roster", value: isLoading ? "…" : String(list.length), badge: "Live", badgeTone: "success" as const, detail: `${active.length} with sign-in access` },
    { label: "Two-factor coverage", value: isLoading ? "…" : `${coverage}%`, badge: coverage === 100 ? "Complete" : "Incomplete", badgeTone: coverage === 100 ? ("success" as const) : ("warning" as const), detail: `${with2fa.length} of ${active.length} active staff` },
    { label: "Locked seats", value: isLoading ? "…" : String(locked.length), badge: locked.length ? "Attention" : "None", badgeTone: locked.length ? ("error" as const) : ("neutral" as const), detail: "locked after failed sign-ins" },
    { label: "Pending two-factor", value: isLoading ? "…" : String(active.length - with2fa.length), badge: active.length - with2fa.length ? "Follow up" : "Done", badgeTone: active.length - with2fa.length ? ("warning" as const) : ("success" as const), detail: "active staff without an authenticator" },
  ]

  return (
    <section
      aria-label="Utilization and engagement key metrics"
      className="grid grid-cols-1 items-stretch gap-gutter-lg sm:grid-cols-2 xl:grid-cols-4"
    >
      {kpis.map((kpi) => (
        <Card key={kpi.label} className="h-full justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {kpi.label}
          </span>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {kpi.value}
            </span>
            <Badge variant={kpi.badgeTone}>{kpi.badge}</Badge>
          </div>
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {kpi.detail}
          </p>
        </Card>
      ))}
    </section>
  )
}
