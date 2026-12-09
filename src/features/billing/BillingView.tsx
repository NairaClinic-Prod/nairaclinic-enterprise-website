"use client"

import { Icon } from "@/components/common/Icon"
import { PageHeader } from "@/components/common/PageHeader"
import { Button } from "@/components/ui/button"
import { AddCardSheet } from "@/features/billing/AddCardSheet"
import { MemberSpendCard } from "@/features/billing/MemberSpendCard"
import { TopUpSheet } from "@/features/billing/TopUpSheet"
import { BalanceCard } from "@/features/billing/BalanceCard"
import { ContractCard } from "@/features/billing/ContractCard"
import { InvoicesTable } from "@/features/billing/InvoicesTable"
import { PaymentCard } from "@/features/billing/PaymentCard"
import { PaymentMethodsCard } from "@/features/billing/PaymentMethodsCard"
import { ProcessingCard } from "@/features/billing/ProcessingCard"
import { TransactionsTable } from "@/features/billing/TransactionsTable"
import { billingHeader } from "@/data/billing"
import { usePaymentsStore } from "@/stores/payments-store"
import { enterpriseCreditRules } from "@/lib/enterprise-api"
import type { EnterpriseCreditRules } from "@/lib/enterprise-credit"
import { useQuery } from "@tanstack/react-query"

export function BillingView() {
  const setAddSheetOpen = usePaymentsStore((state) => state.setAddSheetOpen)
  const { data: liveRules } = useQuery({
    queryKey: ["enterprise", "credit-rules"],
    queryFn: async () => (await enterpriseCreditRules()).data.rules as EnterpriseCreditRules,
    staleTime: 5 * 60_000,
    retry: false,
  })

  return (
    <>
      <PageHeader
        title={billingHeader.title}
        description={billingHeader.description}
        actions={
          <>
            <Button variant="secondary" onClick={() => setAddSheetOpen(true)}>
              Add payment method
            </Button>
            <Button>
              <Icon name="download" className="text-[18px]" />
              Download contract PDF
            </Button>
          </>
        }
      />

      <section
        aria-label="Credit balance and payment methods"
        className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3"
      >
        <BalanceCard />
        <PaymentMethodsCard />
      </section>

      <ProcessingCard />

      <TransactionsTable />

      <section
        aria-label="Member spending"
        className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3"
      >
        <div className="lg:col-span-2">
          <MemberSpendCard />
        </div>
      </section>

      <section
        aria-label="Contract and roster sync"
        className="grid grid-cols-1 items-stretch gap-gutter-lg lg:grid-cols-3"
      >
        <ContractCard />
        <PaymentCard />
      </section>

      <InvoicesTable />
      <AddCardSheet />
      <TopUpSheet rules={liveRules ?? undefined} />
    </>
  )
}
