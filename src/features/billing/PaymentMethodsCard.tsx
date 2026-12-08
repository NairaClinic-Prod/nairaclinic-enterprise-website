"use client"

import { Icon } from "@/components/common/Icon"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { usePaymentsStore } from "@/stores/payments-store"

export function PaymentMethodsCard() {
  const methods = usePaymentsStore((state) => state.methods)
  const setAddSheetOpen = usePaymentsStore((state) => state.setAddSheetOpen)
  const setDefault = usePaymentsStore((state) => state.setDefault)
  const removeMethod = usePaymentsStore((state) => state.removeMethod)

  return (
    <Card className="h-full justify-between gap-gutter-md lg:col-span-2">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader>
          <CardTitle>Payment methods</CardTitle>
          <CardDescription>
            Cards and bank accounts charged when your credit balance runs short
          </CardDescription>
        </CardHeader>

        <ul className="flex flex-col gap-gutter-sm">
          {methods.map((method) => (
            <li
              key={method.id}
              className="flex flex-wrap items-center justify-between gap-gutter-sm rounded-md bg-light-surface-container-low p-gutter-md"
            >
              <div className="flex items-center gap-gutter-md">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-light-surface-container-lowest text-light-primary">
                  <Icon
                    name={method.kind === "bank" ? "account_balance" : "credit_card"}
                    className="text-[20px]"
                  />
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="font-title text-title-md text-light-on-surface">
                    {method.brand}{" "}
                    <span className="font-mono text-mono-md tabular-nums">
                      •••• {method.last4}
                    </span>
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {method.detail}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-gutter-sm">
                {method.isDefault ? (
                  <Badge>Default</Badge>
                ) : (
                  <Button variant="ghost" onClick={() => setDefault(method.id)}>
                    Make default
                  </Button>
                )}
                <Button
                  variant="icon"
                  aria-label={`Remove ${method.brand} ending ${method.last4}`}
                  disabled={method.isDefault}
                  onClick={() => removeMethod(method.id)}
                  className="size-8"
                >
                  <Icon name="delete" className="text-[18px]" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <CardFooter className="flex items-center justify-between gap-gutter-sm">
        <span className="font-body text-body-sm text-light-on-surface-variant">
          The default method is charged first after your credit balance.
        </span>
        <Button variant="tonal" onClick={() => setAddSheetOpen(true)}>
          Add payment method
        </Button>
      </CardFooter>
    </Card>
  )
}
