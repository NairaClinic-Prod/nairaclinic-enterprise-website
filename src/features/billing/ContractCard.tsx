import Link from "next/link"
import { Metric } from "@/components/common/Metric"
import { Credit } from "@/components/common/CreditMark"
import { BrandLoader } from "@/components/BrandLoader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { formatNgn } from "@/lib/enterprise-credit"
import { useEnterpriseContract } from "@/hooks/use-enterprise-queries"

export function ContractCard() {
  const { data, isLoading } = useEnterpriseContract()
  const c = data?.contract

  const renews = c ? new Date(c.renewsAt).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" }) : "—"

  return (
    <Card className="h-full justify-between gap-gutter-lg lg:col-span-2">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader className="flex flex-wrap items-start justify-between gap-gutter-sm">
          <div>
            <CardTitle>{isLoading ? "…" : (c?.title ?? "—")}</CardTitle>
            <CardDescription>
              {isLoading ? "…" : c ? `Contract ID: ${c.id} · Auto-renews ${renews}` : "—"}
            </CardDescription>
          </div>
          <Badge className="px-3 py-1">
            {isLoading
              ? "…"
              : c
                ? c.status === "active"
                  ? "Active coverage"
                  : c.status === "locked"
                    ? "Payment overdue"
                    : "Suspended"
                : "—"}
          </Badge>
        </CardHeader>

        {isLoading ? (
          <BrandLoader overlay={false} size={48} label="Loading contract…" />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-gutter-md border-t border-border pt-gutter-sm sm:grid-cols-4">
              <Metric label="Covered seats" value={String(c?.seats ?? 0)} />
              <Metric
                label="Effective PMPM"
                value={c?.pmpmKobo == null ? "—" : formatNgn(Math.round(c.pmpmKobo / 100))}
                tone="primary"
              />
              <Metric
                label="Contracted cap"
                value={c?.capKobo == null ? "—" : <Credit value={Math.round(c.capKobo / 100)} />}
              />
              <Metric label="Quarter spend to date" value={<Credit value={Math.round((c?.quarterSpendKobo ?? 0) / 100)} />} />
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Included care lines:
              </span>
              {(c?.careLines ?? []).length ? (
                c!.careLines.map((line) => (
                  <span
                    key={line}
                    className="rounded-full bg-light-surface-container-low px-3 py-1 font-label text-label-sm text-light-on-surface"
                  >
                    {line}
                  </span>
                ))
              ) : (
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Care lines appear once credit is used.
                </span>
              )}
            </div>
          </>
        )}
      </div>

      <CardFooter className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {isLoading
            ? "…"
            : (c?.pendingSeats ?? 0) > 0
              ? `${c!.pendingSeats.toLocaleString("en-NG")} new-hire seat${c!.pendingSeats === 1 ? "" : "s"} will bill upon activation.`
              : "New-hire seats bill upon activation."}
        </p>
        <Button variant="tonal" render={<Link href="/profile" />}>
          Adjust seat tier
        </Button>
      </CardFooter>
    </Card>
  )
}
