"use client"

import { useMemo } from "react"
import { Credit } from "@/components/common/CreditMark"
import { FilterChips } from "@/components/common/FilterChips"
import { Icon } from "@/components/common/Icon"
import { SearchField } from "@/components/common/SearchField"
import { SectionHeading } from "@/components/common/SectionHeading"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { transactionTotals, type TransactionStatus } from "@/data/billing"
import { useTransactionsQuery } from "@/hooks/use-enterprise-queries"
import { cn } from "@/lib/utils"
import { useTransactionsStore, type TransactionFilter } from "@/stores/transactions-store"

const filterOptions: { value: TransactionFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "General", label: "General" },
  { value: "Specialist", label: "Specialist" },
  { value: "Pharmacy", label: "Pharmacy" },
  { value: "Lab", label: "Lab" },
  { value: "Top-up", label: "Top-ups" },
]

const statusVariant: Record<TransactionStatus, "success" | "warning" | "neutral" | "error"> = {
  Completed: "success",
  Pending: "warning",
  Refunded: "neutral",
  Failed: "error",
}

export function TransactionsTable() {
  const { data: transactions } = useTransactionsQuery()
  const filter = useTransactionsStore((state) => state.filter)
  const setFilter = useTransactionsStore((state) => state.setFilter)
  const query = useTransactionsStore((state) => state.query)
  const setQuery = useTransactionsStore((state) => state.setQuery)

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()
    return transactions.filter((transaction) => {
      const matchesType = filter === "all" || transaction.type === filter
      const text = `${transaction.initiator.name} ${transaction.id}`.toLowerCase()
      return matchesType && (!term || text.includes(term))
    })
  }, [transactions, filter, query])

  return (
    <section aria-label="Transaction history" className="flex flex-col gap-gutter-md">
      <SectionHeading
        title="Transaction history"
        description="Every charge, refund and top-up, with the employee who started it"
        aside={
          <Button variant="secondary">
            <Icon name="download" className="text-[18px]" />
            Export transactions
          </Button>
        }
      />

      <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
        <SearchField
          label="Search by employee or reference"
          placeholder="Search employee or reference..."
          onQueryChange={setQuery}
        />
        <FilterChips
          label="Filter transactions by service"
          options={filterOptions}
          value={filter}
          onChange={setFilter}
        />
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border bg-light-surface-container-low">
              <TableHead>Date</TableHead>
              <TableHead>Reference</TableHead>
              <TableHead>Initiated by</TableHead>
              <TableHead>Service</TableHead>
              <TableHead>Paid with</TableHead>
              <TableHead align="right">Amount</TableHead>
              <TableHead align="right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell className="font-mono text-mono-sm whitespace-nowrap text-light-on-surface-variant tabular-nums">
                  {transaction.date}
                </TableCell>
                <TableCell className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {transaction.id}
                </TableCell>
                <TableCell>
                  <p className="font-title text-title-md text-light-on-surface">
                    {transaction.initiator.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {transaction.initiator.detail}
                  </p>
                </TableCell>
                <TableCell className="font-body text-body-md text-light-on-surface">
                  {transaction.service}
                </TableCell>
                <TableCell className="font-body text-body-md whitespace-nowrap text-light-on-surface-variant">
                  {transaction.paidWith}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right font-mono text-mono-md tabular-nums",
                    transaction.credit ? "text-light-primary" : "text-light-on-surface"
                  )}
                >
                  <Credit value={transaction.amount} signed={transaction.credit} />
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={statusVariant[transaction.status]}>
                    {transaction.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-10 text-center font-body text-body-md text-light-on-surface-variant"
                >
                  No transactions match this search.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-border bg-light-surface-container-low px-4 py-3">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Showing {rows.length} of {transactionTotals.count} transactions
          </p>
          <div className="flex items-center gap-gutter-sm">
            <Button
              variant="outline"
              className="text-light-on-surface-variant hover:bg-light-surface-container-lowest hover:text-light-on-surface"
            >
              Previous
            </Button>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              {transactionTotals.page}
            </span>
            <Button variant="outline">Next</Button>
          </div>
        </div>
      </TableContainer>
    </section>
  )
}
