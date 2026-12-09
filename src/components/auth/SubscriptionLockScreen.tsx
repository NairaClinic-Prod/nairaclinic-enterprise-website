"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Button } from "@/components/ui/button"
import { clearEnterpriseSession, enterpriseTopupInitialize, type EnterpriseSubscription } from "@/lib/enterprise-api"
import { formatNgn } from "@/lib/enterprise-credit"

// a quiet restricted panel: what is owed, one button to pay it.
// Paystack offers every channel (card, transfer, USSD, mobile money);
// a card used here is kept for next time automatically.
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
  // the checkout adds the service fee on top of the net subscription, so the
  // gross charged matches the amount due exactly
  const netKobo = subscription.subtotalKobo ?? subscription.amountKobo ?? 0
  const feeKobo = subscription.feeKobo ?? 0
  const amountKobo = subscription.amountKobo ?? 0

  const pay = async () => {
    if (!(netKobo > 0)) {
      setError("There is no amount due right now. Check again in a moment.")
      return
    }
    setStarting(true)
    setError(null)
    try {
      const callbackUrl = `${window.location.origin}/billing/topup/callback`
      const res = await enterpriseTopupInitialize({ amountKobo: netKobo, callbackUrl })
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
    <div className="flex w-full flex-col items-center px-4 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-light-surface-container text-light-on-surface-variant" aria-hidden="true">
        <Icon name="lock" className="text-[26px]" />
      </span>
      <h1 className="mt-4 font-headline text-headline-md text-light-on-surface">Access Restricted</h1>
      <p className="mt-2 max-w-md font-body text-body-md text-light-on-surface-variant">
        {orgName} is locked because the {subscription.periodLabel} subscription has not been paid.
      </p>
      {amountKobo > 0 ? (
        <p className="mt-2 font-body text-body-md tabular-nums text-light-on-surface">
          {formatNgn(netKobo)} subscription{feeKobo > 0 ? ` + ${formatNgn(feeKobo)} service fee` : ""} = {formatNgn(amountKobo)} due
        </p>
      ) : null}
      <div className="mt-6 w-full max-w-xs">
        <Button onClick={() => void pay()} disabled={starting || !(netKobo > 0)} className="w-full">
          {starting ? "Opening Paystack…" : "Make payment"}
        </Button>
      </div>
      {error ? (
        <p role="alert" className="mt-3 font-body text-body-sm text-light-error">
          {error}
        </p>
      ) : null}
      <p className="mt-3 font-body text-body-sm text-light-on-surface-variant">
        Cards, bank transfers, USSD and mobile money accepted.
      </p>
      <p className="mt-5 flex items-center gap-4 font-label text-label-md">
        <button type="button" onClick={onPaid} className="cursor-pointer text-light-primary hover:underline">
          I&apos;ve paid — check again
        </button>
        <span aria-hidden="true" className="text-light-outline">·</span>
        <button type="button" onClick={signOut} className="cursor-pointer text-light-on-surface-variant hover:underline">
          Sign out
        </button>
      </p>
    </div>
  )
}
