"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { enterpriseQuoteRequest, enterpriseSignOut, enterpriseTopupInitialize, type EnterpriseSubscription } from "@/lib/enterprise-api"
import { formatNgn } from "@/lib/enterprise-credit"

// a quiet restricted panel: what is owed, one button to pay it.
// Paystack offers every channel (card, transfer, USSD, mobile money);
// a card used here is kept for next time automatically.
// when no plan price is set yet there is nothing to pay, so the org
// contacts the admin for a price quote instead; the dashboard unlocks
// once the price is set and paid.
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
  const [seats, setSeats] = useState("")
  const [note, setNote] = useState("")
  const [requesting, setRequesting] = useState(false)
  const [quoteSent, setQuoteSent] = useState(false)
  // the checkout adds the service fee on top of the net subscription, so the
  // gross charged matches the amount due exactly
  const netKobo = subscription.subtotalKobo ?? subscription.amountKobo ?? 0
  const feeKobo = subscription.feeKobo ?? 0
  const amountKobo = subscription.amountKobo ?? 0
  const needsQuote = !(netKobo > 0)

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

  const requestQuote = async () => {
    if (requesting) return
    setRequesting(true)
    setError(null)
    try {
      const parsedSeats = Math.max(0, Math.floor(Number(seats) || 0))
      await enterpriseQuoteRequest({
        ...(parsedSeats > 0 ? { seats: parsedSeats } : {}),
        ...(note.trim() ? { message: note.trim() } : {}),
      })
      setQuoteSent(true)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send the quote request. Try again.")
    } finally {
      setRequesting(false)
    }
  }

  const [signingOut, setSigningOut] = useState(false)
  const signOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    await enterpriseSignOut()
    router.replace("/login")
    router.refresh()
  }

  return (
    <div className="flex w-full flex-col items-center px-4 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-light-surface-container text-light-on-surface-variant" aria-hidden="true">
        <Icon name="lock" className="text-[26px]" />
      </span>
      <h1 className="mt-4 font-headline text-headline-md text-light-on-surface">Access Restricted</h1>
      {needsQuote ? (
        <p className="mt-2 max-w-md font-body text-body-md text-light-on-surface-variant">
          {orgName} is locked until its first payment is made. Contact the admin for a price quote below — the
          dashboard unlocks once your price is set and paid.
        </p>
      ) : (
        <p className="mt-2 max-w-md font-body text-body-md text-light-on-surface-variant">
          {orgName} is locked because the {subscription.periodLabel} subscription has not been paid.
        </p>
      )}
      {amountKobo > 0 ? (
        <p className="mt-2 font-body text-body-md tabular-nums text-light-on-surface">
          {formatNgn(netKobo)} subscription{feeKobo > 0 ? ` + ${formatNgn(feeKobo)} service fee` : ""} = {formatNgn(amountKobo)} due
        </p>
      ) : null}
      {needsQuote ? (
        quoteSent ? (
          <p role="status" className="mt-6 w-full max-w-xs rounded-xl bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">
            Quote request sent. The admin will reach out with your price — check back here to pay and unlock.
          </p>
        ) : (
          <div className="mt-6 w-full max-w-xs text-left">
            <label htmlFor="lock-quote-seats" className="font-label text-label-md text-light-on-surface">
              How many members should the plan cover?
            </label>
            <Input
              id="lock-quote-seats"
              type="number"
              inputMode="numeric"
              min={0}
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="mt-2 pl-4 font-mono tabular-nums"
              placeholder="e.g. 50"
            />
            <label htmlFor="lock-quote-note" className="mt-4 block font-label text-label-md text-light-on-surface">
              Anything the admin should know? <span className="text-light-on-surface-variant">(optional)</span>
            </label>
            <textarea
              id="lock-quote-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="e.g. we need pharmacy and lab covered"
              className="mt-2 w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
            />
          </div>
        )
      ) : null}
      <div className="mt-6 w-full max-w-xs">
        {needsQuote ? (
          quoteSent ? null : (
            <Button onClick={() => void requestQuote()} disabled={requesting} className="w-full">
              {requesting ? "Sending…" : "Contact admin for price quote"}
            </Button>
          )
        ) : (
          <Button onClick={() => void pay()} disabled={starting || !(netKobo > 0)} className="w-full">
            {starting ? "Opening Paystack…" : "Make payment"}
          </Button>
        )}
      </div>
      {error ? (
        <p role="alert" className="mt-3 font-body text-body-sm text-light-error">
          {error}
        </p>
      ) : null}
      {needsQuote ? null : (
        <p className="mt-3 font-body text-body-sm text-light-on-surface-variant">
          Cards, bank transfers, USSD and mobile money accepted.
        </p>
      )}
      <p className="mt-5 flex items-center gap-4 font-label text-label-md">
        <button type="button" onClick={onPaid} className="cursor-pointer text-light-primary hover:underline">
          I&apos;ve paid — check again
        </button>
        <span aria-hidden="true" className="text-light-outline">·</span>
        <button type="button" onClick={() => void signOut()} disabled={signingOut} className="cursor-pointer text-light-on-surface-variant hover:underline disabled:opacity-60">
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </p>
    </div>
  )
}
