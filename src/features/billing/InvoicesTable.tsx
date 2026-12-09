"use client"

import { Credit } from "@/components/common/CreditMark"
import { FilterChips } from "@/components/common/FilterChips"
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
import { invoiceFilters } from "@/data/billing"
import { useInvoicesQuery } from "@/hooks/use-enterprise-queries"
import { useBillingStore } from "@/stores/billing-store"

export function InvoicesTable() {
  const { data: invoices } = useInvoicesQuery()
  const filter = useBillingStore((state) => state.invoiceFilter)
  const setFilter = useBillingStore((state) => state.setInvoiceFilter)

  const rows =
    filter === "all" ? invoices : invoices.filter((invoice) => invoice.status === filter)

  return (
    <section aria-label="Monthly invoices" className="flex flex-col gap-gutter-md">
      <SectionHeading
        title="Invoices & statements"
        description="Monthly enterprise statements reconciled to active Workday seat counts"
        aside={
          <FilterChips
            label="Filter invoices"
            options={invoiceFilters}
            value={filter}
            onChange={setFilter}
          />
        }
      />

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border bg-light-surface-container-low">
              <TableHead>Invoice</TableHead>
              <TableHead>Billing period</TableHead>
              <TableHead align="right">Seats</TableHead>
              <TableHead align="right">Effective PMPM</TableHead>
              <TableHead align="right">Amount</TableHead>
              <TableHead align="right">Status</TableHead>
              <TableHead align="right">Statement</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((invoice) => (
              <TableRow key={invoice.id}>
                <TableCell className="font-mono text-mono-md text-light-on-surface tabular-nums">
                  {invoice.id}
                </TableCell>
                <TableCell className="font-body text-body-md text-light-on-surface-variant">
                  {invoice.period}
                </TableCell>
                <TableCell className="text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                  {invoice.seats}
                </TableCell>
                <TableCell className="text-right font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                  <Credit value={invoice.pmpm} />
                </TableCell>
                <TableCell className="text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                  <Credit value={invoice.amount} />
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={invoice.status === "Paid" ? "success" : "warning"}>
                    {invoice.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="link">
                    {invoice.status === "Paid" ? "Download PDF" : "Preview"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </section>
  )
}
