"use client"

import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { enterpriseStartCard } from "@/lib/enterprise-api"
import { usePaymentsStore } from "@/stores/payments-store"

// Cards are verified through Paystack: it runs a small ₦50 check, we save the
// card from the verified authorization, then Paystack refunds the check.
// Card numbers never touch our servers.
export function AddCardSheet() {
  const open = usePaymentsStore((state) => state.addSheetOpen)
  const setOpen = usePaymentsStore((state) => state.setAddSheetOpen)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const start = async () => {
    setStarting(true)
    setError(null)
    try {
      const callbackUrl = `${window.location.origin}/billing/cards/callback`
      const res = await enterpriseStartCard({ callbackUrl })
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
              <SheetTitle>Add payment method</SheetTitle>
              <SheetDescription>
                Charged only after your credit balance runs out
              </SheetDescription>
            </div>
            <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
              <Icon name="close" className="text-[18px]" />
            </SheetClose>
          </div>

          <div className="flex flex-col gap-gutter-sm rounded-md bg-light-surface-container-low p-gutter-md">
            <span className="flex items-center gap-2 font-label text-label-md text-light-on-surface">
              <Icon name="lock" className="text-[18px] text-light-primary" />
              Verified by Paystack
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              You&apos;ll be taken to Paystack to enter your card. They run a small ₦50 check
              to confirm it, then refund it immediately — we only ever keep a secure token
              and the last four digits, never the card number.
            </p>
          </div>

          {error ? (
            <p role="alert" className="font-body text-body-sm text-light-error">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-end gap-gutter-sm border-t border-border pt-gutter-md">
          <SheetClose render={<Button variant="secondary" />}>Cancel</SheetClose>
          <Button onClick={() => void start()} disabled={starting}>
            {starting ? "Opening Paystack…" : "Continue to Paystack"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
