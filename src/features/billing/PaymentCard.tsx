"use client"

import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { payment } from "@/data/billing"
import { useBillingStore } from "@/stores/billing-store"

export function PaymentCard() {
  const syncMessage = useBillingStore((state) => state.syncMessage)
  const syncNow = useBillingStore((state) => state.syncNow)

  return (
    <Card className="h-full justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader>
          <CardTitle>{payment.title}</CardTitle>
          <CardDescription>{payment.subtitle}</CardDescription>
        </CardHeader>

        <div className="flex flex-col gap-1 rounded-md bg-light-surface-container-low p-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface">
              {payment.hris}
            </span>
            <span className="font-mono text-mono-sm text-light-primary">
              {payment.hrisStatus}
            </span>
          </div>
          <span
            aria-live="polite"
            className="font-body text-body-sm text-light-on-surface-variant"
          >
            {syncMessage}
          </span>
        </div>
      </div>

      <CardFooter className="flex items-center justify-between gap-gutter-sm">
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          {payment.terms}
        </span>
        <Button variant="tonal" onClick={syncNow}>
          Sync Workday now
        </Button>
      </CardFooter>
    </Card>
  )
}
