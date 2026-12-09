"use client"

import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useCancelInvite, useEnterpriseInvites, useInviteMember } from "@/hooks/use-enterprise-queries"
import { cn } from "@/lib/utils"

// Invites go only to NairaClinic accounts: the backend checks the number first
// and refuses unknown numbers with a plain message we show here.
export function InviteMemberPanel() {
  const [phone, setPhone] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const invite = useInviteMember()
  const cancel = useCancelInvite()
  const pending = useEnterpriseInvites()

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    const digits = phone.replace(/\D/g, "")
    if (digits.length < 7) {
      setError("Enter the member's mobile number, e.g. 0803 123 4567.")
      return
    }
    try {
      const res = await invite.mutateAsync(phone.trim())
      setNotice(res.duplicate ? "That number was already invited and is still pending." : "Invite sent. It appears below until they accept.")
      setPhone("")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send that invite.")
    }
  }

  const rows = pending.data ?? []

  return (
    <section aria-label="Invite members" className="flex flex-col gap-gutter-md">
      <Card className="gap-gutter-md p-gutter-lg">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md text-light-on-surface">Invite by phone number</span>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Only registered NairaClinic accounts can be invited — the number is checked first.
            Accepting members spend from this plan&apos;s credit.
          </p>
        </div>
        <form onSubmit={(e) => void send(e)} className="flex flex-col gap-gutter-sm sm:flex-row">
          <Input
            type="tel"
            inputMode="tel"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); setError(null); setNotice(null) }}
            placeholder="0803 123 4567"
            className="pl-4 font-mono tabular-nums"
            aria-label="Member phone number"
          />
          <Button type="submit" disabled={invite.isPending} className="shrink-0">
            {invite.isPending ? "Sending…" : "Send invite"}
          </Button>
        </form>
        {error ? (
          <p role="alert" className="font-body text-body-sm text-light-error">{error}</p>
        ) : null}
        {notice && !error ? (
          <p role="status" className="font-body text-body-sm text-light-primary">{notice}</p>
        ) : null}
      </Card>

      <Card className="gap-gutter-md p-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface">
            Pending invites {rows.length ? `(${rows.length})` : ""}
          </span>
          {pending.isLoading ? (
            <span className="size-5 animate-spin rounded-full border-2 border-light-outline-variant border-t-light-primary" aria-label="Loading invites" role="status" />
          ) : null}
        </div>
        {!pending.isLoading && !rows.length ? (
          <p className="py-2 text-center font-body text-body-sm text-light-on-surface-variant">
            No pending invites. Everyone invited so far has responded.
          </p>
        ) : (
          <ul className="flex flex-col gap-gutter-sm">
            {rows.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-gutter-sm rounded-md bg-light-surface-container-low p-gutter-sm">
                <div className="min-w-0">
                  <p className="font-mono text-mono-md text-light-on-surface tabular-nums">{row.phone}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Invited {new Date(row.createdAt).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  disabled={cancel.isPending}
                  onClick={() => cancel.mutate(row.id)}
                  className={cn(cancel.isPending && "opacity-60")}
                >
                  Cancel
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  )
}
