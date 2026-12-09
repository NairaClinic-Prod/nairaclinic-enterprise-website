"use client"

import { useEffect, useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Credit } from "@/components/common/CreditMark"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { useEnterpriseDashboard } from "@/hooks/use-enterprise-queries"

const seenKey = (orgId: string, pmpm: number | null, cap: number | null) =>
  `ent-plan-seen:${orgId}:${pmpm ?? "-"}:${cap ?? "-"}`

// Banner plus popup for the plan price the admin set (per-member price and
// spend cap). The popup opens on its own the first time a pricing lands or
// changes; afterwards the banner stays until the admin changes the price.
export function PlanPriceNotice() {
  const { data, isLoading } = useEnterpriseDashboard()
  const [open, setOpen] = useState(false)
  const org = data?.org
  const pmpm = org?.pmpmKobo ?? null
  const cap = org?.capKobo ?? null
  const priced = pmpm != null || cap != null

  useEffect(() => {
    if (!org || !priced) return
    const key = seenKey(org.id, pmpm, cap)
    let seen = false
    try {
      seen = window.localStorage.getItem(key) === "1"
    } catch {
      seen = false
    }
    if (!seen) setOpen(true)
  }, [org, priced, pmpm, cap])

  const markSeen = () => {
    if (!org) return
    try {
      window.localStorage.setItem(seenKey(org.id, pmpm, cap), "1")
    } catch {
      /* private mode: the popup simply shows again next visit */
    }
    setOpen(false)
  }

  if (isLoading || !org || !priced) return null

  return (
    <>
      <section
        aria-label="Your health plan price"
        className="flex flex-col gap-gutter-sm rounded-xl border border-border bg-card p-gutter-md sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-start gap-gutter-sm">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Icon name="verified" className="text-[20px]" />
          </span>
          <div>
            <p className="font-body text-body-md font-semibold">
              Your {org.name} health plan price
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {pmpm != null ? (
                <>
                  <Credit value={pmpm / 100} /> per member / month
                </>
              ) : null}
              {pmpm != null && cap != null ? " · " : null}
              {cap != null ? (
                <>
                  spend cap <Credit value={cap / 100} />
                </>
              ) : null}
            </p>
          </div>
        </div>
        <Button variant="secondary" onClick={() => setOpen(true)}>
          View plan
        </Button>
      </section>

      <Sheet open={open} onOpenChange={(next) => (next ? setOpen(true) : markSeen())}>
        <SheetContent>
          <div className="flex flex-col gap-gutter-md">
            <div className="border-b border-border pb-gutter-sm">
              <SheetTitle>Your health plan price</SheetTitle>
              <SheetDescription>
                Set by your NairaClinic administrator. Every consultation, medicine
                order, and lab test for your members draws from your credit balance
                at twice the service price.
              </SheetDescription>
            </div>

            <dl className="grid grid-cols-2 gap-gutter-md">
              <div className="rounded-xl bg-muted/60 px-4 py-3">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Per member / month
                </dt>
                <dd className="mt-1 font-body text-body-lg font-semibold tabular-nums">
                  {pmpm != null ? <Credit value={pmpm / 100} /> : "—"}
                </dd>
              </div>
              <div className="rounded-xl bg-muted/60 px-4 py-3">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Spend cap
                </dt>
                <dd className="mt-1 font-body text-body-lg font-semibold tabular-nums">
                  {cap != null ? <Credit value={cap / 100} /> : "—"}
                </dd>
              </div>
              <div className="rounded-xl bg-muted/60 px-4 py-3">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Covered members
                </dt>
                <dd className="mt-1 font-body text-body-lg font-semibold tabular-nums">
                  {data?.staff.total ?? 0}
                </dd>
              </div>
              <div className="rounded-xl bg-muted/60 px-4 py-3">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  Credit balance
                </dt>
                <dd className="mt-1 font-body text-body-lg font-semibold tabular-nums">
                  <Credit value={Math.round((data?.credit.balanceKobo ?? 0) / 100)} />
                </dd>
              </div>
            </dl>

            <p className="font-body text-body-sm text-light-on-surface-variant">
              Invite members on the Eligibility page — their care is covered
              automatically while your credit lasts. Top up on the Billing page
              before it runs out.
            </p>

            <Button onClick={markSeen}>Got it</Button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}
