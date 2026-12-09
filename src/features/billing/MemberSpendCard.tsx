"use client"

import { Credit } from "@/components/common/CreditMark"
import { BrandLoader } from "@/components/BrandLoader"
import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useEnterpriseMembers } from "@/hooks/use-enterprise-queries"

// Every credit a member spends, tracked per person straight from the ledger.
export function MemberSpendCard() {
  const { data: members, isLoading, isError } = useEnterpriseMembers()
  const rows = [...(members ?? [])].sort((a, b) => b.spentKobo - a.spentKobo).slice(0, 8)
  const total = (members ?? []).reduce((n, m) => n + m.spentKobo, 0)

  return (
    <Card className="h-full justify-between gap-gutter-md">
      <CardHeader>
        <CardTitle>Member spending</CardTitle>
        <CardDescription>
          {isLoading ? "Loading…" : `${(members ?? []).length} covered members · ${<Credit value={Math.round(total / 100)} />} used`}
        </CardDescription>
      </CardHeader>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading member spending" />
      ) : isError ? (
        <p className="py-4 text-center font-body text-body-sm text-light-error">
          Couldn&apos;t load member spending. Check your connection and try again.
        </p>
      ) : !rows.length ? (
        <p className="py-4 text-center font-body text-body-sm text-light-on-surface-variant">
          No member spending yet — it appears here the first time a covered member uses care.
        </p>
      ) : (
        <div className="flex flex-col gap-1">
          {rows.map((m) => (
            <div key={m.userId} className="flex items-center justify-between gap-gutter-sm border-b border-border py-2 last:border-b-0">
              <div className="min-w-0">
                <p className="truncate font-title text-title-sm text-light-on-surface">
                  {m.name ?? m.email ?? m.phone ?? "Member"}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  {m.department?.trim() ? `${m.department} · ` : ""}{m.charges} charge{m.charges === 1 ? "" : "s"} · {m.active ? <Badge variant="success">Active</Badge> : <Badge variant="neutral">Disabled</Badge>}
                  {m.monthlyCapKobo != null ? (
                    <> · cap <Credit value={Math.round(m.monthlyCapKobo / 100)} />/mo</>
                  ) : null}
                </p>
              </div>
              <span className="shrink-0 font-mono text-mono-md text-light-on-surface tabular-nums">
                <Credit value={Math.round(m.spentKobo / 100)} />
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
