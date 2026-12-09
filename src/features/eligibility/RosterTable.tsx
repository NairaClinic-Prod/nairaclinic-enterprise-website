"use client"

import { useMemo, useState } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { FilterChips } from "@/components/common/FilterChips"
import { SearchField } from "@/components/common/SearchField"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { seatFilters } from "@/data/eligibility"
import { useDepartments, useEnterpriseRoster, useUpdateMemberDepartment, type EnterpriseStaffMember } from "@/hooks/use-enterprise-queries"
import { cn } from "@/lib/utils"
import { useEligibilityStore } from "@/stores/eligibility-store"

type RowStatus = "active" | "disabled" | "pending-2fa" | "locked"

const statusVariant: Record<RowStatus, "success" | "neutral" | "warning" | "error"> = {
  active: "success",
  disabled: "neutral",
  "pending-2fa": "warning",
  locked: "error",
}

const statusLabel: Record<RowStatus, string> = {
  active: "Active",
  disabled: "Disabled",
  "pending-2fa": "2FA pending",
  locked: "Locked",
}

function statusOf(m: EnterpriseStaffMember): RowStatus {
  if (!m.membershipActive || !m.accountActive) return "disabled"
  if (m.locked) return "locked"
  if (!m.twoFactorEnabled) return "pending-2fa"
  return "active"
}

function DepartmentCell({ member }: { member: EnterpriseStaffMember }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(member.department ?? "")
  const update = useUpdateMemberDepartment()
  const { data: catalogue } = useDepartments()
  const options = catalogue ?? []

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => { setValue(member.department ?? ""); setEditing(true) }}
        className="font-body text-body-md text-light-on-surface-variant underline decoration-dotted underline-offset-4 hover:text-light-on-surface"
        title="Set department"
      >
        {member.department?.trim() ? member.department : "Set…"}
      </button>
    )
  }

  const save = (department: string) => {
    update.mutate({ userId: member.userId, department }, { onSuccess: () => setEditing(false) })
  }

  if (options.length) {
    return (
      <span className="inline-flex items-center gap-1">
        <select
          value={options.some((d) => d.name === value) ? value : ""}
          onChange={(e) => save(e.target.value)}
          disabled={update.isPending}
          autoFocus
          className="h-8 max-w-40 rounded-md border border-border bg-card px-2 font-body text-body-md text-light-on-surface"
          aria-label="Department"
        >
          <option value="">Unassigned</option>
          {options.map((d) => (
            <option key={d.id} value={d.name}>{d.name}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={update.isPending}
          onClick={() => setEditing(false)}
          className="rounded-md px-1 py-1 font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface disabled:opacity-50"
          aria-label="Cancel"
        >
          ✕
        </button>
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value.slice(0, 80))}
        placeholder="e.g. Engineering"
        autoFocus
        disabled={update.isPending}
        className="h-8 w-32 rounded-md border border-border bg-card px-2 font-body text-body-md text-light-on-surface"
      />
      <button
        type="button"
        disabled={update.isPending}
        onClick={() => save(value.trim())}
        className="rounded-md px-2 py-1 font-label text-label-sm text-light-primary hover:bg-light-primary/10 disabled:opacity-50"
      >
        Save
      </button>
      <button
        type="button"
        disabled={update.isPending}
        onClick={() => setEditing(false)}
        className="rounded-md px-1 py-1 font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface disabled:opacity-50"
        aria-label="Cancel"
      >
        ✕
      </button>
    </span>
  )
}

export function RosterTable() {
  const { data: staff, isLoading, isError } = useEnterpriseRoster()
  const seatFilter = useEligibilityStore((state) => state.seatFilter)
  const setSeatFilter = useEligibilityStore((state) => state.setSeatFilter)
  const query = useEligibilityStore((state) => state.query)
  const setQuery = useEligibilityStore((state) => state.setQuery)

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()
    return (staff ?? [])
      .map((m) => ({ member: m, status: statusOf(m) }))
      .filter(({ member, status }) => {
        const matchesStatus = seatFilter === "all" || status === seatFilter
        const text = `${member.name ?? ""} ${member.email ?? ""} ${member.phone ?? ""}`.toLowerCase()
        return matchesStatus && (!term || text.includes(term))
      })
  }, [staff, seatFilter, query])

  return (
    <section aria-label="Employee roster" className="flex flex-col gap-gutter-md">
      <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
        <SearchField
          label="Search employee"
          placeholder="Search name, email or phone..."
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
            <TableRow className="border-b border-border bg-light-surface-container-low">
              <TableHead>Employee</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Department</TableHead>
              <TableHead align="right">Joined</TableHead>
              <TableHead align="right">Two-factor</TableHead>
              <TableHead align="right">Seat status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-4">
                  <BrandLoader overlay={false} size={48} label="Loading roster…" />
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center font-body text-body-md text-light-error">
                  Couldn&apos;t load the roster. Check your connection and try again.
                </TableCell>
              </TableRow>
            ) : (
              rows.map(({ member, status }) => (
                <TableRow key={member.userId}>
                  <TableCell>
                    <p className="font-title text-title-md text-light-on-surface">
                      {member.name ?? member.email ?? "Staff member"}
                    </p>
                    {member.name ? (
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {member.email}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="font-body text-body-md text-light-on-surface-variant">
                    {member.phone ?? member.email ?? "—"}
                  </TableCell>
                  <TableCell>
                    <DepartmentCell member={member} />
                  </TableCell>
                  <TableCell className="text-right font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {new Date(member.joinedAt).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={member.twoFactorEnabled ? "success" : "warning"}>
                      {member.twoFactorEnabled ? "On" : "Not set"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={statusVariant[status]}>
                      {statusLabel[status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
            {!isLoading && !isError && rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center font-body text-body-md text-light-on-surface-variant"
                >
                  {staff?.length ? "No staff match this search." : "No staff yet. Add the first person from the directory above."}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-border bg-light-surface-container-low px-4 py-3">
          <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Showing {rows.length} of {staff?.length ?? 0} staff
          </p>
        </div>
      </TableContainer>
    </section>
  )
}
