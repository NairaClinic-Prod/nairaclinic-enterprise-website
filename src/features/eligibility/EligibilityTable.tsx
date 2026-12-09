"use client"

import { useMemo, useState } from "react"
import { BrandLoader } from "@/components/BrandLoader"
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
import {
  useCancelInvite,
  useDepartments,
  useEnterpriseInvites,
  useEnterpriseMembers,
  useRemoveMember,
  useUpdateInviteDepartment,
  useUpdateMemberDepartment,
} from "@/hooks/use-enterprise-queries"
import type { EnterpriseInvite, EnterpriseMember } from "@/lib/enterprise-api"
import type { SeatFilter } from "@/stores/eligibility-store"
import { useEligibilityStore } from "@/stores/eligibility-store"

export type UsageRow =
  | { kind: "member"; member: EnterpriseMember }
  | { kind: "invite"; invite: EnterpriseInvite }

type RowStatus = "active" | "activated" | "invite-pending" | "disabled"

const statusVariant: Record<RowStatus, "success" | "neutral" | "warning" | "error"> = {
  active: "success",
  activated: "neutral",
  "invite-pending": "warning",
  disabled: "error",
}

const statusLabel: Record<RowStatus, string> = {
  active: "Active user",
  activated: "Activated",
  "invite-pending": "Invite pending",
  disabled: "Disabled",
}

function rowStatus(row: UsageRow): RowStatus {
  if (row.kind === "invite") return "invite-pending"
  if (!row.member.active) return "disabled"
  return row.member.charges > 0 ? "active" : "activated"
}

function DepartmentEditor({
  value,
  onSave,
  saving,
}: {
  value: string | null
  onSave: (department: string | null) => void
  saving: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value ?? "")
  const { data: catalogue } = useDepartments()
  const options = catalogue ?? []

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => { setDraft(value ?? ""); setEditing(true) }}
        className="font-body text-body-md text-light-on-surface-variant underline decoration-dotted underline-offset-4 hover:text-light-on-surface"
        title="Set department"
      >
        {value?.trim() ? value : "Set…"}
      </button>
    )
  }

  const commit = (department: string | null) => {
    onSave(department)
    setEditing(false)
  }

  if (options.length) {
    return (
      <span className="inline-flex items-center gap-1">
        <select
          value={options.some((d) => d.name === draft) ? draft : ""}
          onChange={(e) => commit(e.target.value || null)}
          disabled={saving}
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
          disabled={saving}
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
        value={draft}
        onChange={(e) => setDraft(e.target.value.slice(0, 80))}
        placeholder="e.g. Engineering"
        autoFocus
        disabled={saving}
        className="h-8 w-32 rounded-md border border-border bg-card px-2 font-body text-body-md text-light-on-surface"
      />
      <button
        type="button"
        disabled={saving}
        onClick={() => commit(draft.trim() || null)}
        className="rounded-md px-2 py-1 font-label text-label-sm text-light-primary hover:bg-light-primary/10 disabled:opacity-50"
      >
        Save
      </button>
      <button
        type="button"
        disabled={saving}
        onClick={() => setEditing(false)}
        className="rounded-md px-1 py-1 font-body text-body-md text-light-on-surface-variant hover:text-light-on-surface disabled:opacity-50"
        aria-label="Cancel"
      >
        ✕
      </button>
    </span>
  )
}

// compat for the old roster type: members carry everything the editor needs
function MemberDepartment({ member }: { member: { userId: string; department: string | null } }) {
  const update = useUpdateMemberDepartment()
  return (
    <DepartmentEditor
      value={member.department}
      saving={update.isPending}
      onSave={(department) => update.mutate({ userId: member.userId, department: department ?? "" })}
    />
  )
}

function InviteDepartment({ invite }: { invite: EnterpriseInvite }) {
  const update = useUpdateInviteDepartment()
  return (
    <DepartmentEditor
      value={invite.department}
      saving={update.isPending}
      onSave={(department) => update.mutate({ id: invite.id, department })}
    />
  )
}

// two-tap remove: the first tap arms the confirm, the second removes the
// employee from the org (their past spend stays on record)
function RemoveMemberButton({ userId, name }: { userId: string; name: string }) {
  const remove = useRemoveMember()
  const [arming, setArming] = useState(false)
  return (
    <Button
      variant="ghost"
      disabled={remove.isPending}
      onClick={() => {
        if (!arming) {
          setArming(true)
          return
        }
        setArming(false)
        remove.mutate(userId)
      }}
      onBlur={() => setArming(false)}
      aria-label={arming ? `Confirm removing ${name}` : `Remove ${name}`}
      className={arming ? "text-light-error hover:text-light-error" : undefined}
    >
      {remove.isPending ? "Removing…" : arming ? "Confirm remove?" : "Remove"}
    </Button>
  )
}

export function useUsageRows() {
  const membersQuery = useEnterpriseMembers()
  const invitesQuery = useEnterpriseInvites()
  const members = useMemo(() => (membersQuery.data ?? []) as EnterpriseMember[], [membersQuery.data])
  const rows = useMemo<UsageRow[]>(() => {
    const memberRows: UsageRow[] = members.map((member) => ({ kind: "member", member }))
    const inviteRows: UsageRow[] = ((invitesQuery.data ?? []) as EnterpriseInvite[]).map((invite) => ({ kind: "invite", invite }))
    return [...memberRows, ...inviteRows]
  }, [members, invitesQuery.data])
  return {
    rows,
    members,
    invites: (invitesQuery.data ?? []) as EnterpriseInvite[],
    isLoading: membersQuery.isLoading || invitesQuery.isLoading,
    isError: membersQuery.isError || invitesQuery.isError,
  }
}

const PAGE_SIZE = 8

export function EligibilityTable() {
  const { rows, isLoading, isError } = useUsageRows()
  const seatFilter = useEligibilityStore((state) => state.seatFilter)
  const setSeatFilter = useEligibilityStore((state) => state.setSeatFilter)
  const query = useEligibilityStore((state) => state.query)
  const setQuery = useEligibilityStore((state) => state.setQuery)
  const [page, setPage] = useState(0)
  const cancel = useCancelInvite()

  const counts = useMemo(() => {
    const statuses = rows.map(rowStatus)
    return {
      all: rows.length,
      active: statuses.filter((s) => s === "active").length,
      activated: statuses.filter((s) => s === "activated").length,
      unactivated: statuses.filter((s) => s === "activated" || s === "invite-pending").length,
      "invite-pending": statuses.filter((s) => s === "invite-pending").length,
    } satisfies Record<SeatFilter, number>
  }, [rows])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return rows.filter((row) => {
      const status = rowStatus(row)
      const matchesStatus =
        seatFilter === "all" ||
        status === seatFilter ||
        (seatFilter === "unactivated" && (status === "activated" || status === "invite-pending"))
      if (!matchesStatus) return false
      if (!term) return true
      const text =
        row.kind === "member"
          ? `${row.member.name ?? ""} ${row.member.email ?? ""} ${row.member.phone ?? ""} ${row.member.department ?? ""} ${row.member.address ?? ""}`
          : `${row.invite.phone ?? ""} ${row.invite.department ?? ""} ${row.invite.address ?? ""}`
      return text.toLowerCase().includes(term)
    })
  }, [rows, seatFilter, query])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount - 1)
  const visible = filtered.slice(safePage * PAGE_SIZE, safePage * PAGE_SIZE + PAGE_SIZE)

  const filters: { value: SeatFilter; label: string }[] = [
    { value: "all", label: `All (${counts.all})` },
    { value: "active", label: "Active user" },
    { value: "activated", label: "Activated only" },
    { value: "unactivated", label: "Unactivated" },
    { value: "invite-pending", label: "Invite pending" },
  ]

  return (
    <section aria-label="Employee usage and roster" className="flex flex-col gap-gutter-md">
      <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
        <SearchField
          label="Search employee or department"
          placeholder="Search employee or department..."
          onQueryChange={(value) => { setQuery(value); setPage(0) }}
        />
        <FilterChips
          label="Filter by seat status"
          options={filters}
          value={seatFilter}
          onChange={(value) => { setSeatFilter(value); setPage(0) }}
        />
      </div>

      <TableContainer>
        <Table>
          <TableHeader>
            <TableRow className="border-b border-border bg-light-surface-container-low">
              <TableHead>Employee</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Location</TableHead>
              <TableHead align="right">Visits</TableHead>
              <TableHead align="right">Last active</TableHead>
              <TableHead align="right">Seat status</TableHead>
              <TableHead align="right"><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-4">
                  <BrandLoader overlay={false} size={48} label="Loading roster…" />
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center font-body text-body-md text-light-error">
                  Couldn&apos;t load the roster. Check your connection and try again.
                </TableCell>
              </TableRow>
            ) : (
              visible.map((row) => {
                const status = rowStatus(row)
                const key = row.kind === "member" ? row.member.userId : `invite-${row.invite.id}`
                return (
                  <TableRow key={key}>
                    <TableCell>
                      {row.kind === "member" ? (
                        <>
                          <p className="font-title text-title-md text-light-on-surface">
                            {row.member.name ?? row.member.email ?? row.member.phone ?? "Member"}
                          </p>
                          {row.member.email ? (
                            <p className="font-body text-body-sm text-light-on-surface-variant">{row.member.email}</p>
                          ) : null}
                        </>
                      ) : (
                        <>
                          <p className="font-title text-title-md tabular-nums text-light-on-surface">{row.invite.phone}</p>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            Invited {new Date(row.invite.createdAt).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}
                          </p>
                        </>
                      )}
                    </TableCell>
                    <TableCell>
                      {row.kind === "member" ? (
                        <MemberDepartment member={row.member} />
                      ) : (
                        <InviteDepartment invite={row.invite} />
                      )}
                    </TableCell>
                    <TableCell className="max-w-48 truncate font-body text-body-md text-light-on-surface-variant">
                      {(row.kind === "member" ? row.member.address : row.invite.address) ?? "—"}
                    </TableCell>
                    <TableCell className="text-right font-mono text-mono-md tabular-nums text-light-on-surface">
                      {row.kind === "member" ? row.member.charges.toLocaleString("en-NG") : "0"}
                    </TableCell>
                    <TableCell className="text-right font-body text-body-md text-light-on-surface-variant">
                      {row.kind === "member"
                        ? row.member.lastSpentAt
                          ? new Date(row.member.lastSpentAt).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })
                          : "No visits yet"
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant={statusVariant[status]}>{statusLabel[status]}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {row.kind === "invite" ? (
                        <Button
                          variant="ghost"
                          disabled={cancel.isPending}
                          onClick={() => cancel.mutate(row.invite.id)}
                        >
                          Cancel
                        </Button>
                      ) : (
                        <RemoveMemberButton userId={row.member.userId} name={row.member.name ?? row.member.email ?? "this employee"} />
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
            {!isLoading && !isError && filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center font-body text-body-md text-light-on-surface-variant">
                  {rows.length ? "Nobody matches this search." : "Nobody here yet. Add the first person with Add employee above."}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>

        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-border bg-light-surface-container-low px-4 py-3">
          <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
            Showing {filtered.length === 0 ? 0 : safePage * PAGE_SIZE + 1}–{Math.min(filtered.length, safePage * PAGE_SIZE + PAGE_SIZE)} of {filtered.length} employees
          </p>
          <div className="flex items-center gap-gutter-sm">
            <Button
              variant="secondary"
              disabled={safePage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </Button>
            <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
              Page {safePage + 1} of {pageCount}
            </span>
            <Button
              variant="secondary"
              disabled={safePage >= pageCount - 1}
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </TableContainer>
    </section>
  )
}
