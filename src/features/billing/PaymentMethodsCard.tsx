"use client"

import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useEnterprisePaymentMethods, type EnterprisePaymentMethod } from "@/hooks/use-enterprise-queries"
import { enterpriseRemoveCard, enterpriseSetDefaultCard } from "@/lib/enterprise-api"
import { usePaymentsStore } from "@/stores/payments-store"
import { cn } from "@/lib/utils"

export function PaymentMethodsCard() {
  const { data: methods = [], isLoading, isError, refetch } = useEnterprisePaymentMethods()
  const setAddSheetOpen = usePaymentsStore((state) => state.setAddSheetOpen)
  // two-tap delete: first tap arms the confirm on that row, second tap deletes
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const makeDefault = async (id: string) => {
    setError(null)
    setBusyId(id)
    try {
      await enterpriseSetDefaultCard(id)
      await refetch()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not change the default card.")
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (method: EnterprisePaymentMethod) => {
    if (confirmId !== method.id) {
      // first tap: ask for confirmation instead of deleting straight away
      setError(null)
      setConfirmId(method.id)
      return
    }
    setConfirmId(null)
    setError(null)
    setBusyId(method.id)
    try {
      await enterpriseRemoveCard(method.id)
      await refetch()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove this card.")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Card className="h-full justify-between gap-gutter-md lg:col-span-2">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader>
          <CardTitle>Payment methods</CardTitle>
          <CardDescription>
            Cards charged when your credit balance runs short
          </CardDescription>
        </CardHeader>

        {isLoading ? (
          <span className="mx-auto block size-8 animate-spin rounded-full border-2 border-light-outline-variant border-t-light-primary" aria-label="Loading payment methods" role="status" />
        ) : isError ? (
          <p className="py-6 text-center font-body text-body-sm text-light-error">
            Couldn&apos;t load your cards. Check your connection and try again.
          </p>
        ) : methods.length === 0 ? (
          <p className="py-6 text-center font-body text-body-sm text-light-on-surface-variant">
            No cards yet. Add one to use as a backup when credit runs low.
          </p>
        ) : (
          <ul className="flex flex-col gap-gutter-sm">
            {methods.map((method) => (
              <li
                key={method.id}
                className={cn(
                  "flex flex-wrap items-center justify-between gap-gutter-sm rounded-md bg-light-surface-container-low p-gutter-md",
                  confirmId === method.id && "border border-light-error/50",
                )}
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-light-surface-container-lowest text-light-primary">
                    <Icon name="credit_card" className="text-[20px]" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-title text-title-md text-light-on-surface">
                      {method.brand ?? "Card"}{" "}
                      <span className="font-mono text-mono-md tabular-nums">
                        •••• {method.last4}
                      </span>
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface-variant">
                      {method.expiry ? `Expires ${method.expiry} · ` : ""}{confirmId === method.id ? "Tap delete again to confirm removal" : "Verified by Paystack"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-gutter-sm">
                  {method.isDefault ? (
                    <Badge>Default</Badge>
                  ) : (
                    <Button variant="ghost" disabled={busyId === method.id} onClick={() => void makeDefault(method.id)}>
                      Make default
                    </Button>
                  )}
                  <Button
                    variant={confirmId === method.id ? "primary" : "icon"}
                    aria-label={confirmId === method.id ? `Confirm removing ${method.brand ?? "card"} ending ${method.last4}` : `Remove ${method.brand ?? "card"} ending ${method.last4}`}
                    disabled={busyId === method.id}
                    onClick={() => void remove(method)}
                    onBlur={() => setConfirmId((id) => (id === method.id ? null : id))}
                    className={cn("size-8", confirmId === method.id && "bg-light-error text-white hover:bg-light-error")}
                    title={confirmId === method.id ? "Click again to confirm" : "Remove"}
                  >
                    <Icon name="delete" className="text-[18px]" />
                    {confirmId === method.id ? <span className="pr-1 font-label text-label-sm">Sure?</span> : null}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {error ? (
          <p role="alert" className="font-body text-body-sm text-light-error">
            {error}
          </p>
        ) : null}
      </div>

      <CardFooter className="flex items-center justify-between gap-gutter-sm">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          The default card is charged first after your credit balance.
        </span>
        <Button variant="tonal" onClick={() => setAddSheetOpen(true)}>
          Add card
        </Button>
      </CardFooter>
    </Card>
  )
}
