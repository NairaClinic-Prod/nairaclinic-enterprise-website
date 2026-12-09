"use client"

import { SectionHeading } from "@/components/common/SectionHeading"
import { EmptyState } from "@/components/common/EmptyState"
import { BrandLoader } from "@/components/BrandLoader"
import { ProgressBar } from "@/components/common/ProgressBar"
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
import type { BarTone } from "@/lib/tones"

const BAR_TONES: BarTone[] = ["primary", "container", "accent", "outline"]

export function DepartmentTable() {
  const { data, isLoading } = useEnterpriseAnalytics()
  const departments = data?.departments ?? []
  const enrolled = departments.reduce((n, d) => n + d.members, 0)
  const seats = data?.summary.seats ?? enrolled
  const quarterLabel = (() => {
    const now = new Date()
    return `Q${Math.floor(now.getMonth() / 3) + 1} visits`
  })()

  return (
    <section aria-label="Department breakdown" className="flex flex-col gap-gutter-md">
      <SectionHeading
        title="Department adoption"
        description="Enrollment, quarterly utilization, and visits across your departments"
        aside={
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {departments.length} department{departments.length === 1 ? "" : "s"} · {seats.toLocaleString("en-NG")} seats
          </span>
        }
      />

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading departments…" />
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
                <TableHead align="right">Enrolled</TableHead>
                <TableHead>Active utilization</TableHead>
                <TableHead align="right">{quarterLabel}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments.map((d, i) => (
                <TableRow key={d.department}>
                  <TableCell>
                    <p className="font-title text-title-md text-light-on-surface">{d.department}</p>
                  </TableCell>
                  <TableCell className="text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                    {d.members.toLocaleString("en-NG")}
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-3">
                      <ProgressBar value={Math.round(d.activePct)} tone={BAR_TONES[i % BAR_TONES.length]!} size="lg" className="min-w-28 flex-1" />
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        {d.activePct.toFixed(1)}%
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-mono text-mono-md text-light-on-surface tabular-nums">
                    {d.visits.toLocaleString("en-NG")}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </section>
  )
}
