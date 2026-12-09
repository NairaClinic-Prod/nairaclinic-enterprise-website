"use client"

import { useState } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Credit } from "@/components/common/CreditMark"
import { useEnterpriseCreditRules, useUpdateCreditRules } from "@/hooks/use-enterprise-queries"
import {
  creditCostForServiceKobo,
  creditForTopupKobo,
  type EnterpriseCreditRules,
} from "@/lib/enterprise-credit"

// the org's own coin rules: what a naira buys, and what a naira of care
// costs. blank fields keep falling back to the platform defaults, and the
// top-up bonus maths itself never changes.
export function CoinSettingsView() {
  const { data: rules, isLoading, isError } = useEnterpriseCreditRules()

  return (
    <>
      <PageHeader
        title="Coin settings"
        description="What a naira buys in coin, and what a naira of care costs in coin. Subscription billing is separate and unchanged."
      />

      {isLoading ? (
        <BrandLoader overlay={false} size={56} label="Loading coin rules" />
      ) : isError || !rules ? (
        <p className="py-10 text-center font-body text-body-md text-light-error">
          Couldn&apos;t load the coin rules. Check your connection and try again.
        </p>
      ) : (
        <CoinForm key={`${rules.earnThresholdKobo}-${rules.earnHighBonusPercent}-${rules.earnLowBonusKobo}-${rules.spendMultiplier}`} rules={rules} />
      )}
    </>
  )
}

function CoinForm({ rules }: { rules: EnterpriseCreditRules }) {
  const save = useUpdateCreditRules()
  const [threshold, setThreshold] = useState(String(Math.round(rules.earnThresholdKobo / 100)))
  const [highPct, setHighPct] = useState(String(rules.earnHighBonusPercent))
  const [lowBonus, setLowBonus] = useState(String(Math.round(rules.earnLowBonusKobo / 100)))
  const [multiplier, setMultiplier] = useState(String(rules.spendMultiplier))
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const num = (v: string) => (v.trim() === "" ? NaN : Number(v))
  const previewRules =
    rules && Number.isFinite(num(threshold)) && Number.isFinite(num(highPct)) && Number.isFinite(num(lowBonus)) && Number.isFinite(num(multiplier))
      ? {
          earnThresholdKobo: Math.max(0, Math.round(num(threshold) * 100)),
          earnHighBonusPercent: Math.min(100, Math.max(0, Math.floor(num(highPct)))),
          earnLowBonusKobo: Math.max(0, Math.round(num(lowBonus) * 100)),
          spendMultiplier: Math.min(10, Math.max(1, num(multiplier))),
        }
      : null
  const previewTopup = previewRules ? creditForTopupKobo(100_000_000, previewRules) : null
  const previewVisit = previewRules ? creditCostForServiceKobo(500_000, previewRules) : null

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (!previewRules) {
      setError("Fill every field with a number before saving.")
      return
    }
    try {
      await save.mutateAsync({
        earnThresholdNgn: Math.round(previewRules.earnThresholdKobo / 100),
        earnHighBonusPercent: previewRules.earnHighBonusPercent,
        earnLowBonusNgn: Math.round(previewRules.earnLowBonusKobo / 100),
        spendMultiplier: previewRules.spendMultiplier,
      })
      setNotice("Coin rules saved. New top-ups and visits use them immediately.")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the coin rules.")
    }
  }

  return (
    <Card className="gap-gutter-md p-gutter-lg">
          <CardHeader>
            <CardTitle>Conversion & spend rate</CardTitle>
            <CardDescription>
              Top-ups at or above the threshold earn the percentage bonus; smaller top-ups earn the flat bonus.
              Every naira of care costs the spend rate in coin.
            </CardDescription>
          </CardHeader>

          <form onSubmit={(e) => void submit(e)} className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Bonus threshold (₦)</span>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="pl-4 font-mono tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Bonus at/above threshold (%)</span>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={100}
                  value={highPct}
                  onChange={(e) => setHighPct(e.target.value)}
                  className="pl-4 font-mono tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Flat bonus below threshold (₦ in coin)</span>
                <Input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={lowBonus}
                  onChange={(e) => setLowBonus(e.target.value)}
                  className="pl-4 font-mono tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface">Spend rate (coin per ₦1 of care)</span>
                <Input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={10}
                  step="0.5"
                  value={multiplier}
                  onChange={(e) => setMultiplier(e.target.value)}
                  className="pl-4 font-mono tabular-nums"
                />
              </label>
            </div>

            {previewTopup && previewVisit != null ? (
              <p aria-live="polite" className="rounded-md bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface">
                A ₦1,000,000 top-up earns{" "}
                <span className="font-semibold tabular-nums text-light-primary">
                  <Credit value={Math.round(previewTopup.creditKobo / 100)} />
                </span>{" "}
                and a ₦5,000 visit costs{" "}
                <span className="font-semibold tabular-nums text-light-primary">
                  <Credit value={Math.round(previewVisit / 100)} />
                </span>
                .
              </p>
            ) : null}

            {error ? (
              <p role="alert" className="font-body text-body-sm text-light-error">{error}</p>
            ) : null}
            {notice ? (
              <p role="status" className="font-body text-body-sm text-light-primary">{notice}</p>
            ) : null}

            <div>
              <Button type="submit" disabled={save.isPending}>
                {save.isPending ? "Saving…" : "Save coin rules"}
              </Button>
            </div>
          </form>
    </Card>
  )
}
