"use client"

import { useState } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { Credit } from "@/components/common/CreditMark"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useEnterpriseMembers, useUpdateMemberCap } from "@/hooks/use-enterprise-queries"

function CapCell({ userId, capKobo }: { userId: string; capKobo: number | null }) {
  const update = useUpdateMemberCap()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(capKobo == null ? "" : String(Math.round(capKobo / 100)))

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => { setValue(capKobo == null ? "" : String(Math.round(capKobo / 100))); setEditing(true) }}
        className="font-mono text-mono-sm text-light-on-surface-variant underline decoration-dotted underline-offset-4 hover:text-light-on-surface tabular-nums"
        title="Set monthly cap"
      >
        {capKobo == null ? "No cap" : <Credit value={Math.round(capKobo / 100)} />}
      </button>
    )
  }

  const save = () => {
    const trimmed = value.trim()
    const credit = trimmed === "" ? null : Math.max(0, Math.round(Number(trimmed) || 0) * 100)
    update.mutate({ userId, monthlyCapKobo: credit }, { onSuccess: () => setEditing(false) })
  }

  return (
    <span className="inline-flex items-center gap-1">
      <Input
        value={value}
        onChange={(e) => setValue(e.target.value.replace(/[^0-9]/g, "").slice(0, 9))}
        placeholder="Credit"
        disabled={update.isPending}
        autoFocus
        className="h-8 w-28 rounded-md px-2 font-mono text-mono-sm tabular-nums"
        aria-label="Monthly cap in credit"
      />
      <button
        type="button"
        disabled={update.isPending}
        onClick={save}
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

export function MemberCapsCard() {
  const { data, isLoading, isError } = useEnterpriseMembers()
  const members = data ?? []

  return (
    <Card className="gap-gutter-md">
      <div>
        <h2 className="font-title text-title-lg text-light-on-surface">Member spending caps</h2>
        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
          Monthly org-credit allowance per covered member. Over the cap, the member simply pays another way.
        </p>
      </div>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading members…" />
      ) : isError ? (
        <p className="py-4 text-center font-body text-body-sm text-light-error">Couldn&apos;t load members. Try again.</p>
      ) : !members.length ? (
        <p className="py-4 text-center font-body text-body-sm text-light-on-surface-variant">
          No covered members yet. Accept an invite to set a cap.
        </p>
      ) : (
        <ul className="flex flex-col">
          {members.map((m) => (
            <li key={m.userId} className="flex items-center justify-between gap-gutter-sm border-b border-border py-2.5 last:border-b-0">
              <div className="min-w-0">
                <p className="truncate font-body text-body-md text-light-on-surface">
                  {m.name ?? m.email ?? m.phone ?? "Member"}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  <Credit value={Math.round((m.monthSpentKobo ?? 0) / 100)} /> used this month
                  {m.department?.trim() ? ` · ${m.department}` : ""}
                </p>
              </div>
              <span className="flex shrink-0 items-center gap-2">
                <span className="font-body text-body-sm text-light-on-surface-variant">Cap</span>
                <CapCell userId={m.userId} capKobo={m.monthlyCapKobo} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
