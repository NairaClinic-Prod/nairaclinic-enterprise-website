"use client"

import { ProgressBar } from "@/components/common/ProgressBar"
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
import { useDepartmentsQuery } from "@/hooks/use-enterprise-queries"
import { cn } from "@/lib/utils"

export function DepartmentTable() {
  const { data: departments } = useDepartmentsQuery()

  return (
    <section aria-label="Department breakdown" className="flex flex-col gap-gutter-md">
      <SectionHeading
        title="Department adoption"
        description="Enrollment, quarterly utilization, and visits across your departments"
        aside={
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            5 departments · 2,900 seats
          </span>
        }
      />

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow className="border-b border-light-outline-variant/60 bg-light-surface-container-low">
              <TableHead>Department</TableHead>
              <TableHead align="right">Enrolled</TableHead>
              <TableHead>Active utilization</TableHead>
              <TableHead align="right">Q4 visits</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departments.map((row) => (
              <TableRow key={row.name}>
                <TableCell className="font-title text-title-md text-light-on-surface">
                  {row.name}
                </TableCell>
                <TableCell className="text-right font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                  {row.enrolled}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-gutter-sm">
                    <ProgressBar
                      value={row.utilization}
                      tone={row.utilizationTone}
                      className="w-24"
                    />
                    <span
                      className={cn(
                        "font-mono text-mono-sm tabular-nums",
                        row.utilizationTone === "primary"
                          ? "text-light-primary"
                          : "text-light-secondary"
                      )}
                    >
                      {row.utilizationLabel}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                  {row.visits}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </section>
  )
}
