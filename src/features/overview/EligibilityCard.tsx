"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Credit } from "@/components/common/CreditMark"
import { LensCard } from "@/features/overview/LensCard"
import { useEnterpriseDashboard, useEnterpriseRoster } from "@/hooks/use-enterprise-queries"
import { useOverviewStore } from "@/stores/overview-store"

export function EligibilityCard() {
  const setDrawerOpen = useOverviewStore((state) => state.setDrawerOpen)
  const { data: roster } = useEnterpriseRoster()
  const { data: dashboard } = useEnterpriseDashboard()

  const list = roster ?? []
  const active = list.filter((m) => m.membershipActive && m.accountActive)
  const pending2fa = active.filter((m) => !m.twoFactorEnabled)
  const locked = list.filter((m) => m.locked)
  const spentKobo = dashboard?.credit.spentThisMonthKobo ?? 0

  const rows = [
    { label: "Active seats", value: String(active.length) },
    { label: "Awaiting two-factor setup", value: String(pending2fa.length) },
    { label: "Locked seats", value: String(locked.length) },
  ]

  return (
    <LensCard groups={["hr", "finance"]} className="justify-between gap-gutter-md">
      <CardHeader className="flex items-start justify-between gap-gutter-sm">
        <div>
          <CardTitle>Eligibility this month</CardTitle>
          <CardDescription>Live from your staff roster</CardDescription>
        </div>
        <span className="font-mono text-mono-sm text-light-primary tabular-nums">
          <Credit value={Math.round(spentKobo / 100)} />
        </span>
      </CardHeader>

      <div className="flex flex-col gap-gutter-sm">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between border-b border-border py-2 last:border-b-0"
          >
            <span className="font-body text-body-md text-light-on-surface-variant">
              {row.label}
            </span>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {row.value}
            </span>
          </div>
        ))}
      </div>

      <CardFooter className="flex items-center justify-between gap-gutter-sm">
        <Button variant="tonal" onClick={() => setDrawerOpen(true)}>
          Review {pending2fa.length + locked.length} pending
        </Button>
        <Button variant="ghost" render={<Link href="/eligibility" />}>
          View roster
        </Button>
      </CardFooter>
    </LensCard>
  )
}
