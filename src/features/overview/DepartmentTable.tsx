"use client"

import { SectionHeading } from "@/components/common/SectionHeading"
import { Credit } from "@/components/common/CreditMark"
import { EmptyState } from "@/components/common/EmptyState"
import { BrandLoader } from "@/components/BrandLoader"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useEnterpriseAnalytics } from "@/hooks/use-enterprise-queries"

export function DepartmentTable() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const departments = data?.departments ?? []
  const totals = departments.reduce(
    (n, d) => ({ members: n.members + d.members, visits: n.visits + d.visits, creditKobo: n.creditKobo + d.creditKobo }),
    { members: 0, visits: 0, creditKobo: 0 },
  )

  return (
    <section aria-label="Department breakdown" className="flex flex-col gap-gutter-md">
      <SectionHeading
        title="Department adoption"
        description="Enrollment, quarterly utilization, and visits across your departments"
      />

      {isLoading ? (
        <BrandLoader overlay={false} size={56} />
      ) : !departments.length ? (
        <EmptyState
          icon="corporate_fare"
          title="No department data yet"
          text="Group members into departments from the eligibility roster and breakdowns will appear here."
        />
      ) : (
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border bg-light-surface-container-low">
                <TableHead>Department</TableHead>
                <TableHead align="right">Members</TableHead>
                <TableHead align="right">Visits</TableHead>
                <TableHead align="right">Credit used</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments.map((d) => (
                <TableRow key={d.department}>
                  <TableCell>
                    <p className="font-title text-title-md text-light-on-surface">{d.department}</p>
                  </TableCell>
                  <TableCell className="text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                    {d.members}
                  </TableCell>
                  <TableCell className="text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                    {d.visits}
                  </TableCell>
                  <TableCell className="text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                    <Credit value={Math.round(d.creditKobo / 100)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-border bg-light-surface-container-low px-4 py-3">
            <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {departments.length} department{departments.length === 1 ? "" : "s"} · {totals.members} members ·{" "}
              {totals.visits} visits
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              <Credit value={Math.round(totals.creditKobo / 100)} />
            </p>
          </div>
        </TableContainer>
      )}
    </section>
  )
}
