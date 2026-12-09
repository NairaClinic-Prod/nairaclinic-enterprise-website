"use client"

import { useMemo, useState } from "react"
import { Icon } from "@/components/common/Icon"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { AddEmployeeDialog } from "@/features/eligibility/AddEmployeeDialog"
import { EligibilityTable, useUsageRows } from "@/features/eligibility/EligibilityTable"
import { useRemindInvites } from "@/hooks/use-enterprise-queries"
import { eligibilityHeader } from "@/data/eligibility"

function usageCsv(rows: { name: string; email: string; phone: string; department: string; visits: number; lastActive: string; status: string }[]): string {
  const esc = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`
  const lines = ["name,email,phone,department,visits,last_active,status"]
  for (const r of rows) lines.push([esc(r.name), esc(r.email), esc(r.phone), esc(r.department), r.visits, esc(r.lastActive), esc(r.status)].join(","))
  return lines.join("\n")
}

// employee usage & roster: who is active, who is set up but idle, and who
// was invited but has not accepted yet — all from live members and invites
export function EligibilityView() {
  const { rows, members, invites } = useUsageRows()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [remindNotice, setRemindNotice] = useState<string | null>(null)
  const remind = useRemindInvites()

  const stats = useMemo(() => {
    const live = members.filter((m) => m.active)
    const activeUsers = live.filter((m) => m.charges > 0)
    const idle = live.filter((m) => m.charges === 0)
    const totalVisits = live.reduce((n, m) => n + m.charges, 0)
    const pct = (n: number) => (live.length ? `${Math.round((n / live.length) * 1000) / 10}%` : "—")
    return {
      total: live.length,
      activeUsers: activeUsers.length,
      activePct: pct(activeUsers.length),
      totalVisits,
      avg: activeUsers.length ? (totalVisits / activeUsers.length).toFixed(2) : "—",
      idle: idle.length,
      idlePct: pct(idle.length),
      pending: invites.length,
    }
  }, [members, invites])

  const exportCsv = () => {
    const data = rows.map((row) => {
      if (row.kind === "member") {
        const m = row.member
        return {
          name: m.name ?? "",
          email: m.email ?? "",
          phone: m.phone ?? "",
          department: m.department ?? "",
          visits: m.charges,
          lastActive: m.lastSpentAt ? new Date(m.lastSpentAt).toISOString().slice(0, 10) : "never",
          status: !m.active ? "disabled" : m.charges > 0 ? "active user" : "activated",
        }
      }
      return {
        name: "",
        email: "",
        phone: row.invite.phone ?? "",
        department: row.invite.department ?? "",
        visits: 0,
        lastActive: `invited ${new Date(row.invite.createdAt).toISOString().slice(0, 10)}`,
        status: "invite pending",
      }
    })
    const blob = new Blob([usageCsv(data)], { type: "text/csv;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `enterprise-usage-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const sendReminders = async () => {
    setRemindNotice(null)
    try {
      const res = await remind.mutateAsync()
      setRemindNotice(
        res.reminded > 0
          ? `Reminder emails sent to ${res.reminded} ${res.reminded === 1 ? "person" : "people"}.`
          : "Nobody to remind — every invite without an email address was skipped.",
      )
    } catch (e) {
      setRemindNotice(e instanceof Error ? e.message : "Could not send reminders.")
    }
  }

  return (
    <>
      <PageHeader
        title={eligibilityHeader.title}
        description={eligibilityHeader.description}
        actions={
          <>
            {stats.pending > 0 ? (
              <Button variant="secondary" onClick={() => void sendReminders()} disabled={remind.isPending}>
                {remind.isPending ? "Sending…" : `Remind ${stats.pending} pending`}
              </Button>
            ) : null}
            <Button onClick={() => setDialogOpen(true)}>
              <Icon name="person_add" className="text-[18px]" />
              Add employee
            </Button>
            <Button variant="secondary" onClick={() => { setExporting(true); try { exportCsv() } finally { setExporting(false) } }} disabled={exporting || !rows.length}>
              <Icon name="download" className="text-[18px]" />
              Export usage CSV
            </Button>
          </>
        }
      />

      {remindNotice ? (
        <p role="status" className="font-body text-body-sm text-light-primary">{remindNotice}</p>
      ) : null}

      <section aria-label="Usage summary" className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
        <Card className="h-full justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">Active users (1+ visit)</span>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-headline-lg tabular-nums text-light-on-surface">
              {stats.activeUsers.toLocaleString("en-NG")}
            </span>
            <Badge variant="success">{stats.activePct}</Badge>
          </div>
          <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            {stats.totalVisits.toLocaleString("en-NG")} total visits · {stats.avg} avg
          </p>
        </Card>

        <Card className="h-full justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">Activated, 0 visits yet</span>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-headline-lg tabular-nums text-light-on-surface">
              {stats.idle.toLocaleString("en-NG")}
            </span>
            <Badge variant="neutral">{stats.idlePct}</Badge>
          </div>
          <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            Set up and covered, no care used
          </p>
        </Card>

        <Card className="h-full justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface-variant">Unactivated & pending</span>
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-headline text-headline-lg tabular-nums text-light-on-surface">
              {(stats.pending + stats.idle).toLocaleString("en-NG")}
            </span>
            {stats.pending > 0 ? <Badge variant="warning">{stats.pending} invited</Badge> : null}
          </div>
          <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            {stats.pending} invited + {stats.idle} yet to visit
          </p>
        </Card>
      </section>

      <EligibilityTable />
      <AddEmployeeDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  )
}
