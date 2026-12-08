"use client"

import { useMemo } from "react"
import { FilterChips } from "@/components/common/FilterChips"
import { SearchField } from "@/components/common/SearchField"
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
import { rosterTotal, seatFilters, type Employee } from "@/data/eligibility"
import { useEmployeesQuery } from "@/hooks/use-enterprise-queries"
import { cn } from "@/lib/utils"
import { useEligibilityStore } from "@/stores/eligibility-store"

const statusVariant: Record<Employee["status"], "success" | "neutral" | "warning"> = {
  "Active user": "success",
  Activated: "neutral",
  Unactivated: "warning",
  "Pending Jan 1": "warning",
}

export function RosterTable() {
  const { data: employees } = useEmployeesQuery()
  const seatFilter = useEligibilityStore((state) => state.seatFilter)
  const setSeatFilter = useEligibilityStore((state) => state.setSeatFilter)
  const query = useEligibilityStore((state) => state.query)
  const setQuery = useEligibilityStore((state) => state.setQuery)

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()
    return employees.filter((employee) => {
      const matchesStatus = seatFilter === "all" || employee.status === seatFilter
      const text = `${employee.name} ${employee.department}`.toLowerCase()
      return matchesStatus && (!term || text.includes(term))
    })
  }, [employees, seatFilter, query])

  return (
    <section aria-label="Employee usage roster" className="flex flex-col gap-gutter-md">
      <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
        <SearchField
          label="Search employee or department"
          placeholder="Search employee or department..."
          onQueryChange={setQuery}
        />
        <FilterChips
          label="Filter by seat status"
          options={seatFilters}
          value={seatFilter}
          onChange={setSeatFilter}
        />
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow className="border-b border-light-outline-variant/60 bg-light-surface-container-low">
              <TableHead>Employee</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Location</TableHead>
              <TableHead align="right">Q4 visits</TableHead>
              <TableHead align="right">Last active</TableHead>
              <TableHead align="right">Seat status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((employee) => (
              <TableRow key={employee.email}>
                <TableCell>
                  <p className="font-title text-title-md text-light-on-surface">
                    {employee.name}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {employee.email}
                  </p>
                </TableCell>
                <TableCell className="font-body text-body-md text-light-on-surface-variant">
                  {employee.department}
                </TableCell>
                <TableCell className="font-body text-body-md text-light-on-surface-variant">
                  {employee.location}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right font-mono text-mono-md tabular-nums",
                    employee.visits > 0
                      ? "text-light-on-surface"
                      : "text-light-on-surface-variant"
                  )}
                >
                  {employee.visits}
                </TableCell>
                <TableCell className="text-right font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {employee.lastActive}
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={statusVariant[employee.status]}>
                    {employee.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center font-body text-body-md text-light-on-surface-variant"
                >
                  No employees match this search.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant/60 bg-light-surface-container-low px-4 py-3">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Showing {rows.length} of {rosterTotal.employees} employees
          </p>
          <div className="flex items-center gap-gutter-sm">
            <Button
              variant="outline"
              className="text-light-on-surface-variant hover:bg-light-surface-container-lowest hover:text-light-on-surface"
            >
              Previous
            </Button>
            <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
              {rosterTotal.page}
            </span>
            <Button variant="outline">Next</Button>
          </div>
        </div>
      </TableContainer>
    </section>
  )
}
