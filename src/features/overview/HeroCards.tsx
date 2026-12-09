"use client"

import { Credit } from "@/components/common/CreditMark"
import { LensCard } from "@/features/overview/LensCard"
import { Metric } from "@/components/common/Metric"
import { useEnterpriseDashboard, useEnterpriseRoster } from "@/hooks/use-enterprise-queries"

function WorkforceCard() {
  const { data: roster, isLoading } = useEnterpriseRoster()
  const list = roster ?? []
  const active = list.filter((m) => m.membershipActive && m.accountActive)
  const with2fa = active.filter((m) => m.twoFactorEnabled)
  const coverage = active.length ? Math.round((with2fa.length / active.length) * 100) : 0

  return (
    <LensCard groups={["hr", "leadership"]} className="justify-between gap-gutter-md">
      <div className="flex flex-col gap-1">
        <span className="font-label text-label-md text-light-on-surface-variant">Workforce coverage</span>
        <span className="font-headline text-display-lg text-light-on-surface tabular-nums">
          {isLoading ? "…" : active.length.toLocaleString("en-NG")}
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant">
          {isLoading ? "Loading roster…" : `active seats of ${list.length.toLocaleString("en-NG")} on the roster`}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-gutter-md">
        <Metric label="2FA coverage" value={isLoading ? "…" : `${coverage}%`} tone={coverage === 100 ? "primary" : "default"} />
        <Metric label="Locked seats" value={isLoading ? "…" : String(list.filter((m) => m.locked).length)} />
      </div>
    </LensCard>
  )
}

function CreditCard() {
  const { data, isLoading } = useEnterpriseDashboard()
  const balance = data?.credit.balanceKobo ?? 0
  const spent = data?.credit.spentThisMonthKobo ?? 0

  return (
    <LensCard groups={["finance", "leadership"]} className="justify-between gap-gutter-md">
      <div className="flex flex-col gap-1">
        <span className="font-label text-label-md text-light-on-surface-variant">Credit balance</span>
        <span className="font-headline text-display-lg text-light-on-surface tabular-nums">
          {isLoading ? "…" : <Credit value={Math.round(balance / 100)} />}
        </span>
        <span className="font-body text-body-sm text-light-on-surface-variant">Live from your ledger</span>
      </div>
      <div className="grid grid-cols-2 gap-gutter-md">
        <Metric label="Spent this month" value={isLoading ? "…" : <Credit value={Math.round(spent / 100)} />} />
        <Metric label="Active seats" value={isLoading ? "…" : String(data?.staff.active ?? 0)} />
      </div>
    </LensCard>
  )
}

export function HeroCards() {
  return (
    <section aria-label="Executive summary" className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-2">
      <WorkforceCard />
      <CreditCard />
    </section>
  )
}
