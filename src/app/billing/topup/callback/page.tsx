"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useRef, useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Credit } from "@/components/common/CreditMark"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardTitle } from "@/components/ui/card"
import { enterpriseTopupVerify } from "@/lib/enterprise-api"
import { formatNgn } from "@/lib/enterprise-credit"
import { cn } from "@/lib/utils"

type Outcome =
  | { status: "checking" }
  | { status: "paid"; creditKobo: number; amountKobo: number; alreadyPosted: boolean }
  | { status: "failed"; message: string };

function CallbackInner() {
  const params = useSearchParams()
  const reference = params.get("reference") ?? params.get("trxref") ?? ""
  const [outcome, setOutcome] = useState<Outcome>(() =>
    reference ? { status: "checking" } : { status: "failed", message: "No payment reference came back with you." },
  )
  const ran = useRef(false)

  useEffect(() => {
    if (!reference || ran.current) return
    ran.current = true
    let alive = true
    enterpriseTopupVerify({ reference })
      .then((res) => {
        if (!alive) return
        if (!res?.success) throw new Error("Verification failed.")
        setOutcome({
          status: "paid",
          creditKobo: res.data.transaction.creditKobo,
          amountKobo: res.data.transaction.amountKobo,
          alreadyPosted: res.data.alreadyPosted,
        })
      })
      .catch((e: unknown) => {
        if (!alive) return
        setOutcome({ status: "failed", message: e instanceof Error ? e.message : "We could not confirm that payment." })
      })
    return () => {
      alive = false
    }
  }, [reference])

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md items-center gap-gutter-md p-8 text-center">
        {outcome.status === "checking" ? (
          <>
            <span className="size-8 animate-spin rounded-full border-2 border-light-outline-variant border-t-light-primary" aria-label="Confirming your payment" role="status" />
            <CardTitle>Confirming your payment…</CardTitle>
            <CardDescription>Asking Paystack whether the money landed. This takes a few seconds.</CardDescription>
          </>
        ) : outcome.status === "paid" ? (
          <>
            <span className="grid size-12 place-items-center rounded-full bg-light-primary/15 text-light-primary" aria-hidden="true">
              <Icon name="check" className="text-[26px]" />
            </span>
            <CardTitle>Credit added</CardTitle>
            <CardDescription>
              {formatNgn(outcome.amountKobo)} received
              {outcome.alreadyPosted ? " (this payment was already counted — nothing added twice)" : null}.
            </CardDescription>
            <span className="font-headline text-display-lg text-light-on-surface tabular-nums">
              +<Credit value={Math.round(outcome.creditKobo / 100)} />
            </span>
            <Button render={<Link href="/overview" />}>Back to dashboard</Button>
          </>
        ) : (
          <>
            <span className="grid size-12 place-items-center rounded-full bg-light-error-container text-light-error" aria-hidden="true">
              <Icon name="close" className="text-[26px]" />
            </span>
            <CardTitle>Not confirmed yet</CardTitle>
            <CardDescription>{outcome.message}</CardDescription>
            <div className={cn("flex flex-wrap items-center justify-center gap-gutter-sm")}>
              <Button variant="secondary" render={<Link href="/plan-billing" />}>
                Back to billing
              </Button>
              <Button onClick={() => window.location.reload()}>Try again</Button>
            </div>
          </>
        )}
      </Card>
    </main>
  )
}

export default function TopupCallbackPage() {
  return (
    <Suspense>
      <CallbackInner />
    </Suspense>
  )
}
