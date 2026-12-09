import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Credit } from "@/components/common/CreditMark"
import { useEnterpriseDashboard } from "@/hooks/use-enterprise-queries"
import { useBillingStore } from "@/stores/billing-store"

export function BalanceCard() {
  const setTopUpOpen = useBillingStore((state) => state.setTopUpOpen)
  const { data, isLoading, isError } = useEnterpriseDashboard()
  const balanceKobo = data?.credit.balanceKobo ?? 0
  const spentKobo = data?.credit.spentThisMonthKobo ?? 0

  return (
    <Card className="h-full justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-md">
        <CardHeader>
          <CardTitle>Credit balance</CardTitle>
          <CardDescription>Prepaid care credits · auto top-up enabled</CardDescription>
        </CardHeader>

        <span className="font-headline text-display-lg text-light-on-surface tabular-nums">
          {isLoading ? "…" : <Credit value={Math.round(balanceKobo / 100)} />}
        </span>

        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between rounded-md bg-light-surface-container-low px-gutter-md py-gutter-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Spent this month
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              {isLoading ? "…" : <Credit value={Math.round(spentKobo / 100)} />}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-md bg-light-surface-container-low px-gutter-md py-gutter-sm">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Auto top-up
            </span>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              On
            </span>
          </div>
        </div>
        {isError ? (
          <p className="font-body text-body-sm text-light-error">Couldn&apos;t load the live balance. Check your connection.</p>
        ) : null}
      </div>

      <CardFooter className="flex items-center justify-between gap-gutter-sm">
        <p className="font-body text-body-sm text-light-on-surface-variant">
          Pays for visits, labs and pharmacy orders
        </p>
        <Button variant="tonal" onClick={() => setTopUpOpen(true)}>Add credit</Button>
      </CardFooter>
    </Card>
  )
}
