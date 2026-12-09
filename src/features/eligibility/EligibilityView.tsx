"use client"

import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { InviteMemberPanel } from "@/features/eligibility/InviteMemberPanel"
import { RosterTable } from "@/features/eligibility/RosterTable"
import { UsageTiers } from "@/features/eligibility/UsageTiers"
import { eligibilityHeader } from "@/data/eligibility"
import { useEnterpriseRoster } from "@/hooks/use-enterprise-queries"

function rosterCsv(rows: Array<{ name: string | null; email: string | null; phone: string | null; twoFactorEnabled: boolean; membershipActive: boolean; accountActive: boolean; locked: boolean; joinedAt: string }>): string {
  const esc = (v: string | null | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`
  const lines = ["name,email,phone,two_factor,status,joined_at"]
  for (const r of rows) {
    const status = !r.membershipActive || !r.accountActive ? "disabled" : r.locked ? "locked" : r.twoFactorEnabled ? "active" : "2fa_pending"
    lines.push([esc(r.name), esc(r.email), esc(r.phone), r.twoFactorEnabled ? "on" : "off", status, new Date(r.joinedAt).toISOString()].join(","))
  }
  return lines.join("\n")
}

export function EligibilityView() {
  const { data: roster } = useEnterpriseRoster()
  const [exporting, setExporting] = useState(false)

  const exportCsv = () => {
    const rows = (roster ?? []).map((m) => ({
      name: m.name,
      email: m.email,
      phone: m.phone,
      twoFactorEnabled: m.twoFactorEnabled,
      membershipActive: m.membershipActive,
      accountActive: m.accountActive,
      locked: m.locked,
      joinedAt: m.joinedAt,
    }))
    const blob = new Blob([rosterCsv(rows)], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `enterprise-roster-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <>
      <PageHeader
        title={eligibilityHeader.title}
        description={eligibilityHeader.description}
        actions={
          <Button onClick={() => { setExporting(true); try { exportCsv() } finally { setExporting(false) } }} disabled={exporting || !(roster ?? []).length}>
            <Icon name="download" className="text-[18px]" />
            Export roster CSV
          </Button>
        }
      />

      <UsageTiers />
      <InviteMemberPanel />
      <RosterTable />
    </>
  )
}
