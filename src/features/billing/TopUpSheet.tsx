"use client"

import { useEffect, useState } from "react"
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
import { enterpriseWallet } from "@/data/billing"
import { enterpriseCreditRules } from "@/lib/enterprise-api"
import {
  DEFAULT_ENTERPRISE_CREDIT_RULES,
  creditForTopupKobo,
  formatNgn,
  type EnterpriseCreditRules,
} from "@/lib/enterprise-credit"
import { Credit } from "@/components/common/CreditMark"
import { useBillingStore } from "@/stores/billing-store"
import { cn } from "@/lib/utils"

export function TopUpSheet() {
  const open = useBillingStore((state) => state.topUpOpen)
  const setOpen = useBillingStore((state) => state.setTopUpOpen)
  const [copied, setCopied] = useState(false)
  const [amountNgn, setAmountNgn] = useState("1000000")
  const [rules, setRules] = useState<EnterpriseCreditRules>(DEFAULT_ENTERPRISE_CREDIT_RULES)

  useEffect(() => {
    if (!open) return
    enterpriseCreditRules()
      .then((res) => {
        if (res?.data?.rules) setRules(res.data.rules)
      })
      .catch(() => undefined)
  }, [open ])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(enterpriseWallet.accountNumber)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const amountKobo = Math.max(0, Math.round((Number(amountNgn) || 0) * 100))
  const preview = creditForTopupKobo(amountKobo, rules)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-border pb-gutter-sm">
            <div>
              <SheetTitle>Add credit</SheetTitle>
              <SheetDescription>
                Transfer to your enterprise wallet — credit lands automatically, with bonus.
              </SheetDescription>
            </div>
            <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
              <Icon name="close" className="text-[18px]" />
            </SheetClose>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <label htmlFor="topup-amount" className="font-label text-label-md text-light-on-surface">
              How much will you transfer? (₦)
            </label>
            <Input
              id="topup-amount"
              type="number"
              inputMode="numeric"
              min={0}
              value={amountNgn}
              onChange={(e) => setAmountNgn(e.target.value)}
              className="pl-4 font-mono tabular-nums"
              placeholder="1000000"
            />
            {preview.creditKobo > 0 ? (
              <p className="font-body text-body-sm text-light-on-surface" aria-live="polite">
                You transfer <span className="font-semibold tabular-nums">{formatNgn(preview.netKobo)}</span>
                {" "}→ you get <span className="font-semibold tabular-nums text-light-primary"><Credit value={Math.round(preview.creditKobo / 100)} /></span>
                {preview.bonusKobo > 0 ? (
                  <span className="text-light-on-surface-variant"> (includes <Credit value={Math.round(preview.bonusKobo / 100)} /> bonus)</span>
                ) : null}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-gutter-sm rounded-md bg-light-surface-container-low p-gutter-md">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Transfer to this account
            </span>
            <button
              type="button"
              onClick={() => void copy()}
              title="Tap to copy account number"
              className="flex w-full items-center gap-3 rounded-md text-left transition-colors hover:bg-muted/40"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-card text-light-primary">
                <Icon name="account_balance" className="text-[20px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5 font-mono text-mono-md font-semibold text-light-on-surface tabular-nums">
                  {enterpriseWallet.accountNumber}
                  <Icon name="content_copy" className="text-[16px] text-light-on-surface-variant" />
                </span>
                <span className="block truncate font-body text-body-sm text-light-on-surface-variant">
                  {enterpriseWallet.bankName} · {enterpriseWallet.accountName}
                </span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 font-label text-label-md transition-colors",
                  copied ? "border-light-primary bg-light-primary text-light-on-primary" : "border-border bg-card",
                )}
              >
                <Icon name={copied ? "check" : "content_copy"} className="text-[16px]" />
                {copied ? "Copied!" : "Copy"}
              </span>
            </button>
          </div>

          <ol className="flex list-decimal flex-col gap-1.5 pl-5 font-body text-body-sm text-light-on-surface-variant">
            <li>Transfer any amount from your corporate account.</li>
            <li>Credit lands in minutes, with the bonus above, and applies to every bill automatically.</li>
            <li>Auto top-up still guards you when credit runs low.</li>
          </ol>
        </div>

        <div className="flex items-center justify-end gap-gutter-sm border-t border-border pt-gutter-md">
          <SheetClose render={<Button variant="secondary" />}>Done</SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  )
}
