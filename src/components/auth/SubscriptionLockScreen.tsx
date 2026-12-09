"use client"

import Image from "next/image"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardTitle } from "@/components/ui/card"
import {
  clearEnterpriseSession,
  enterpriseTopupInitialize,
  type EnterprisePaymentMethod,
  type EnterpriseSubscription,
} from "@/lib/enterprise-api"
import { formatNgn } from "@/lib/enterprise-credit"
import { useEnterprisePaymentMethods } from "@/hooks/use-enterprise-queries"

// the whole dashboard behind a subscription lock: the period, what is owed,
// and one payment button. Paystack offers every channel (card, transfer,
// USSD, mobile money); a card used here is kept for next time automatically.
export function SubscriptionLockScreen({
  subscription,
  orgName,
  onPaid,
}: {
  subscription: EnterpriseSubscription
  orgName: string
  onPaid: () => void
}) {
  const router = useRouter()
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { data: methods } = useEnterprisePaymentMethods()
  const saved = (methods ?? []) as EnterprisePaymentMethod[]
  const amountKobo = subscription.amountKobo ?? 0

  const pay = async () => {
    if (!(amountKobo > 0)) {
      setError("There is no amount due right now. Check again in a moment.")
      return
    }
    setStarting(true)
    setError(null)
    try {
      const callbackUrl = `${window.location.origin}/billing/topup/callback`
      const res = await enterpriseTopupInitialize({ amountKobo, callbackUrl })
      if (!res?.success || !res.data?.authorizationUrl) throw new Error("Could not start the Paystack checkout.")
      window.location.href = res.data.authorizationUrl
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start the Paystack checkout.")
      setStarting(false)
    }
  }

  const signOut = () => {
    clearEnterpriseSession()
    router.replace("/login")
    router.refresh()
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <Card className="w-full max-w-md items-center gap-gutter-md p-8 text-center">
        <span className="relative size-14 shrink-0 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5" aria-hidden="true">
          <Image src="/icon.png" alt="" fill sizes="100px" className="object-contain p-[16%]" priority />
        </span>
        <span className="grid size-12 place-items-center rounded-full bg-light-error-container text-light-error" aria-hidden="true">
          <Icon name="lock" filled className="text-[26px]" />
        </span>
        <div>
          <CardTitle>Subscription payment overdue</CardTitle>
          <CardDescription>
            {orgName} is locked because the {subscription.periodLabel} subscription has not been paid.
            Dashboards stay hidden until the payment lands.
          </CardDescription>
        </div>

        <div className="w-full rounded-xl border border-border bg-light-surface-container-low px-gutter-md py-gutter-sm">
          <p className="font-label text-label-sm text-light-on-surface-variant">Amount due</p>
          <p className="font-headline text-headline-md text-light-on-surface tabular-nums">
            {amountKobo > 0 ? formatNgn(Math.round(amountKobo / 100)) : "—"}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">{subscription.periodLabel}</p>
        </div>

        {saved.length ? (
          <p className="flex flex-wrap items-center justify-center gap-1.5 font-body text-body-sm text-light-on-surface-variant">
            <Icon name="credit_card" className="text-[18px]" />
            Saved {saved.length === 1 ? "card" : "cards"}:{" "}
            {saved.map((m) => (
              <span key={m.id} className="rounded-full bg-light-surface-container-low px-2.5 py-0.5 font-label text-label-sm text-light-on-surface tabular-nums">
                •• {m.last4}
              </span>
            ))}
          </p>
        ) : null}

        <div className="flex w-full flex-col gap-gutter-sm">
          <Button onClick={() => void pay()} disabled={starting || !(amountKobo > 0)} className="w-full">
            {starting ? "Opening Paystack…" : "Make payment"}
          </Button>
          <Button variant="secondary" onClick={onPaid} className="w-full">
            I&apos;ve paid — check again
          </Button>
          <Button variant="ghost" onClick={signOut} className="w-full">
            Sign out
          </Button>
        </div>

        {error ? (
          <p role="alert" className="font-body text-body-sm text-light-error">
            {error}
          </p>
        ) : null}

        <p className="font-body text-body-sm text-light-on-surface-variant">
          Paystack accepts cards, bank transfers, USSD and mobile money.
          {starting ? null : " A card you pay with is saved for next time."}
        </p>
      </Card>
    </main>
  )
}
