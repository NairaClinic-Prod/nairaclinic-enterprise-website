import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Credit } from "@/components/common/CreditMark"
import { balanceCard } from "@/data/billing"
import { useBillingStore } from "@/stores/billing-store"

export function BalanceCard() {
  const setTopUpOpen = useBillingStore((state) => state.setTopUpOpen)
  return (
    <Card className="h-full justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader>
          <CardTitle>{balanceCard.title}</CardTitle>
          <CardDescription>{balanceCard.subtitle}</CardDescription>
        </CardHeader>

        <span className="font-headline text-display-lg text-light-on-surface tabular-nums">
          <Credit value={balanceCard.value} />
        </span>

        <div className="flex flex-col gap-gutter-sm">
          {balanceCard.rows.map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between rounded-md bg-light-surface-container-low px-gutter-md py-gutter-sm"
            >
              <span className="font-body text-body-sm text-light-on-surface-variant">
                {row.label}
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                {"credit" in row && row.credit && typeof row.value === "number" ? <Credit value={row.value} /> : row.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      <CardFooter className="flex items-center justify-between gap-gutter-sm">
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          Updated just now
        </span>
        <Button variant="tonal" onClick={() => setTopUpOpen(true)}>Add credit</Button>
      </CardFooter>
    </Card>
  )
}
