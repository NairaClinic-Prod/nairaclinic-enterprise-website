"use client"

import { SectionHeading } from "@/components/common/SectionHeading"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export function InvoicesTable() {
  return (
    <section aria-label="Monthly invoices" className="flex flex-col gap-gutter-md">
      <SectionHeading
        title="Invoices & statements"
        description="Monthly enterprise statements reconciled to active seat counts"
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
            <TableRow>
              <TableCell
                colSpan={7}
                className="py-10 text-center font-body text-body-md text-light-on-surface-variant"
              >
                No statements yet. Your first invoice appears here at month end.
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </section>
  )
}
