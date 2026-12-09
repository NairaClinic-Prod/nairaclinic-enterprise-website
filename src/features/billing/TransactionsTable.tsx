"use client"

import { useMemo, useState } from "react"
import { FilterChips } from "@/components/common/FilterChips"
import { Credit } from "@/components/common/CreditMark"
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
import { useEnterpriseBilling, useEnterpriseRoster, type EnterpriseTxn } from "@/hooks/use-enterprise-queries"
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

type RowStatus = "Completed" | "Pending" | "Failed";
const statusVariant: Record<RowStatus, "success" | "warning" | "neutral" | "error"> = {
  Completed: "success",
  Pending: "warning",
  Failed: "neutral",
}

type Row = {
  id: string
  reference: string
  date: string
  initiator: string
  initiatorDetail: string
  service: string
  paidWith: string
  kind: "topup" | "spend"
  creditKobo: number
  status: RowStatus
  type: TransactionFilter
};

function serviceType(service: string | null): Exclude<TransactionFilter, "all"> {
  if (!service) return "General"
  if (/top-?up/i.test(service)) return "Top-up"
  if (/specialist/i.test(service)) return "Specialist"
  if (/pharmac/i.test(service)) return "Pharmacy"
  if (/lab/i.test(service)) return "Lab"
  return "General"
}

function toRow(txn: EnterpriseTxn, nameByUser: Map<string, { name: string; email: string | null }>): Row {
  const who = txn.createdByUserId ? nameByUser.get(txn.createdByUserId) : undefined
  const status: RowStatus = txn.status === "posted" ? "Completed" : txn.status === "pending" ? "Pending" : "Failed"
  const d = new Date(txn.createdAt)
  return {
    id: txn.id,
    reference: txn.reference ?? txn.id.slice(0, 8).toUpperCase(),
    date: `${d.toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })} · ${d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: false })}`,
    initiator: who?.name ?? "Staff member",
    initiatorDetail: who?.email ?? "Enterprise account",
    service: txn.kind === "topup" ? "Credit top-up" : (txn.service ?? "Care spend"),
    paidWith: txn.kind === "topup" ? "Paystack" : "Credit balance",
    kind: txn.kind === "topup" ? "topup" : "spend",
    creditKobo: txn.creditKobo,
    status,
    type: txn.kind === "topup" ? "Top-up" : serviceType(txn.service),
  }
}

const PAGE_SIZE = 20

export function TransactionsTable() {
  const [page, setPage] = useState(1)
  const { data: billing, isLoading, isError } = useEnterpriseBilling(page, PAGE_SIZE)
  const { data: roster } = useEnterpriseRoster()
  const filter = useTransactionsStore((state) => state.filter)
  const setFilter = useTransactionsStore((state) => state.setFilter)
  const query = useTransactionsStore((state) => state.query)
  const setQuery = useTransactionsStore((state) => state.setQuery)

  const nameByUser = useMemo(() => {
    const map = new Map<string, { name: string; email: string | null }>()
    for (const m of roster ?? []) {
      map.set(m.userId, { name: m.name ?? m.email ?? "Staff member", email: m.email });
    }
    return map
  }, [roster])

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()
    return (billing?.transactions ?? []).map((t) => toRow(t, nameByUser)).filter((row) => {
      const matchesType = filter === "all" || row.type === filter
      const text = `${row.initiator} ${row.reference}`.toLowerCase()
      return matchesType && (!term || text.includes(term))
    })
  }, [billing, nameByUser, filter, query])

  const totalPages = Math.max(1, Math.ceil((billing?.total ?? 0) / PAGE_SIZE))

  return (
    <section aria-label="Transaction history" className="flex flex-col gap-gutter-md">
      <SectionHeading
        title="Transaction history"
        description="Every credit movement on this account, newest first"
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
          placeholder="Search reference..."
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
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center">
                  <span className="mx-auto block size-8 animate-spin rounded-full border-2 border-light-outline-variant border-t-light-primary" aria-label="Loading transactions…" role="status" />
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center font-body text-body-md text-light-error">
                  Couldn&apos;t load transactions. Check your connection and try again.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-mono text-mono-sm whitespace-nowrap text-light-on-surface-variant tabular-nums">
                    {transaction.date}
                  </TableCell>
                  <TableCell className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {transaction.reference}
                  </TableCell>
                  <TableCell>
                    <p className="font-title text-title-md text-light-on-surface">
                      {transaction.initiator}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {transaction.initiatorDetail}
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
                      transaction.kind === "topup" ? "text-light-primary" : "text-light-on-surface"
                    )}
                  >
                    <Credit value={Math.round(transaction.creditKobo / 100)} signed={transaction.kind === "topup"} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={statusVariant[transaction.status]}>
                      {transaction.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
            {!isLoading && !isError && rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-10 text-center font-body text-body-md text-light-on-surface-variant"
                >
                  No transactions yet. Top up to see the first one here.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-border bg-light-surface-container-low px-4 py-3">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Showing {rows.length} of {billing?.total ?? 0} transactions
          </p>
          <div className="flex items-center gap-gutter-sm">
            <Button
              variant="outline"
              className="text-light-on-surface-variant hover:bg-light-surface-container-lowest hover:text-light-on-surface"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              Page {page} of {totalPages}
            </span>
            <Button variant="outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      </TableContainer>
    </section>
  )
}
