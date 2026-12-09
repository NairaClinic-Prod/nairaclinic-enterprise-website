"use client"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { useEnterpriseRoster } from "@/hooks/use-enterprise-queries"

export function UsageTiers() {
  const { data: staff, isLoading } = useEnterpriseRoster()
  const list = staff ?? []
  const active = list.filter((m) => m.membershipActive && m.accountActive)
  const with2fa = active.filter((m) => m.twoFactorEnabled)
  const locked = list.filter((m) => m.locked)
  const coverage = active.length ? Math.round((with2fa.length / active.length) * 100) : 0

  const tiers = [
    { label: "Active seats", value: isLoading ? "…" : `${active.length} of ${list.length}`, badge: "Live roster", badgeTone: "success" as const, detail: "staff with sign-in access" },
    { label: "Two-factor coverage", value: isLoading ? "…" : `${coverage}%`, badge: coverage === 100 ? "Complete" : "Incomplete", badgeTone: coverage === 100 ? ("success" as const) : ("warning" as const), detail: `${with2fa.length} of ${active.length} active staff set up` },
    { label: "Locked seats", value: isLoading ? "…" : String(locked.length), badge: locked.length ? "Attention" : "None", badgeTone: locked.length ? ("error" as const) : ("neutral" as const), detail: "locked after too many failed sign-ins" },
  ]

  return (
    <section
      aria-label="Employee usage tiers"
      className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3"
    >
      {tiers.map((tier) => (
        <Card key={tier.label} className="h-full justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {tier.label}
          </span>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {tier.value}
            </span>
            <Badge variant={tier.badgeTone}>{tier.badge}</Badge>
          </div>
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {tier.detail}
          </p>
        </Card>
      ))}
    </section>
  )
}
