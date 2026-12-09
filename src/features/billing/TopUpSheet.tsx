"use client"

import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { enterpriseTopupInitialize } from "@/lib/enterprise-api"
import {
  DEFAULT_ENTERPRISE_CREDIT_RULES,
  creditForTopupKobo,
  formatNgn,
  serviceFeeKoboFor,
  type EnterpriseCreditRules,
} from "@/lib/enterprise-credit"
import { Credit } from "@/components/common/CreditMark"
import { useBillingStore } from "@/stores/billing-store"

export function TopUpSheet({ rules }: { rules?: EnterpriseCreditRules | null }) {
  const open = useBillingStore((state) => state.topUpOpen)
  const setOpen = useBillingStore((state) => state.setTopUpOpen)
  const [amount, setAmount] = useState("1000000")
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const effective = rules ?? DEFAULT_ENTERPRISE_CREDIT_RULES
  const amountKobo = Math.max(0, Math.round((Number(amount) || 0) * 100))
  const preview = creditForTopupKobo(amountKobo, effective)
  const feeKobo = serviceFeeKoboFor(preview.netKobo)

  const pay = async () => {
    if (!(amountKobo > 0)) {
      setError("Enter an amount greater than zero.")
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

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-border pb-gutter-sm">
            <div>
              <SheetTitle>Add credit</SheetTitle>
              <SheetDescription>
                Pay with card, transfer or USSD through Paystack — your credit lands automatically.
              </SheetDescription>
            </div>
            <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
              <Icon name="close" className="text-[18px]" />
            </SheetClose>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <label htmlFor="topup-amount" className="font-label text-label-md text-light-on-surface">
              How much will you pay? (₦)
            </label>
            <Input
              id="topup-amount"
              type="number"
              inputMode="numeric"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-4 font-mono tabular-nums"
              placeholder="1000000"
            />
            {preview.creditKobo > 0 ? (
              <p aria-live="polite" className="rounded-md bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">
                You pay <span className="font-semibold tabular-nums">{formatNgn(preview.netKobo + feeKobo)}</span>
                <span className="text-light-on-surface-variant"> ({formatNgn(feeKobo)} service fee)</span>
                {" "}→ you get <span className="font-semibold tabular-nums text-light-primary"><Credit value={Math.round(preview.creditKobo / 100)} /></span>
                {preview.bonusKobo > 0 ? (
                  <span className="text-light-on-surface-variant"> (includes <Credit value={Math.round(preview.bonusKobo / 100)} /> bonus)</span>
                ) : null}
              </p>
            ) : null}
            {error ? (
              <p role="alert" className="font-body text-body-sm text-light-error">
                {error}
              </p>
            ) : null}
          </div>

          <ul className="flex list-decimal flex-col gap-1.5 pl-5 font-body text-body-sm text-light-on-surface-variant">
            <li>Paystack accepts cards, bank transfers and USSD.</li>
            <li>Credit lands the moment Paystack confirms — no waiting on anyone.</li>
          </ul>
        </div>

        <div className="flex items-center justify-between gap-gutter-sm border-t border-border pt-gutter-md">
          <SheetClose render={<Button variant="secondary" />}>Cancel</SheetClose>
          <Button onClick={() => void pay()} disabled={starting || !(amountKobo > 0)}>
            {starting ? "Opening Paystack…" : "Pay with Paystack"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
