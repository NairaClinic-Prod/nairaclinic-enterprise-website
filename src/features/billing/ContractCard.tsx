import { Metric } from "@/components/common/Metric"
import { Credit } from "@/components/common/CreditMark"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useEnterpriseDashboard } from "@/hooks/use-enterprise-queries"

const CARE_LINES = ["Behavioral health", "Urgent & primary care", "Dermatology", "Preventive & Rx"]

export function ContractCard() {
  const { data, isLoading } = useEnterpriseDashboard()
  const org = data?.org
  const pmpm = org?.pmpmKobo ?? null
  const cap = org?.capKobo ?? null
  const spent = data?.credit.spentThisMonthKobo ?? 0
  const seats = data?.staff.total ?? 0

  return (
    <Card className="h-full justify-between gap-gutter-lg lg:col-span-2">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader className="flex flex-wrap items-start justify-between gap-gutter-sm">
          <div>
            <CardTitle>Enterprise Plus · Annual Agreement</CardTitle>
            <CardDescription>Contract ID: CC-ENT-2026-0419 · Auto-renews Jan 1, 2027</CardDescription>
          </div>
          <Badge className="px-3 py-1">{org ? (org.isActive ? "Active coverage" : "Suspended") : "…"}</Badge>
        </CardHeader>

        <div className="grid grid-cols-2 gap-gutter-md border-t border-border pt-gutter-sm sm:grid-cols-4">
          <Metric label="Covered seats" value={isLoading ? "…" : String(seats)} />
          <Metric label="Effective PMPM" value={pmpm == null ? (isLoading ? "…" : "—") : pmpm / 100} tone="primary" credit={pmpm != null} />
          <Metric label="Contracted cap" value={cap == null ? (isLoading ? "…" : "—") : cap / 100} credit={cap != null} />
          <Metric label="Q4 spend to date" value={<Credit value={Math.round(spent / 100)} />} />
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface-variant">
            Included care lines:
          </span>
          {CARE_LINES.map((line) => (
            <span
              key={line}
              className="rounded-full bg-light-surface-container-low px-3 py-1 font-label text-label-sm text-light-on-surface"
            >
              {line}
            </span>
          ))}
        </div>
      </div>

      <CardFooter className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {seats > 0 ? `${seats} seats on this plan. New hires bill at the PMPM rate above upon activation.` : "Seats on this plan bill at the PMPM rate above upon activation."}
        </p>
        <Button variant="tonal">Adjust seat tier</Button>
      </CardFooter>
    </Card>
  )
}
