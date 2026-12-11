"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { enterpriseContactAdmin, type EnterpriseContactReason } from "@/lib/enterprise-api"
import { cn } from "@/lib/utils"

const REASONS: { value: EnterpriseContactReason; label: string }[] = [
  { value: "account_creation", label: "Create an account" },
  { value: "forgot_password", label: "Forgot password" },
  { value: "other", label: "Something else" },
]

const field =
  "mt-2 w-full rounded-xl border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"

// the same request the locked screen sends for a price quote (member count and
// a note), for people who cannot sign in: they say who they are and why
export function ContactAdminSheet({
  open,
  onOpenChange,
  initialEmail = "",
  initialCode = "",
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialEmail?: string
  initialCode?: string
}) {
  const [reason, setReason] = useState<EnterpriseContactReason>("account_creation")
  const [name, setName] = useState("")
  const [email, setEmail] = useState(initialEmail)
  const [orgName, setOrgName] = useState("")
  const [orgCode, setOrgCode] = useState(initialCode)
  const [seats, setSeats] = useState("")
  const [note, setNote] = useState("")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (sending) return
    setError(null)
    if (name.trim().length < 2) return setError("Enter your name.")
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email so the admin can reply.")
    if (reason === "other" && !note.trim()) return setError("Tell the admin what you need help with.")
    setSending(true)
    try {
      const parsedSeats = Math.max(0, Math.floor(Number(seats) || 0))
      await enterpriseContactAdmin({
        reason,
        name: name.trim(),
        email: email.trim(),
        ...(orgName.trim() ? { orgName: orgName.trim() } : {}),
        ...(orgCode.trim() ? { orgCode: orgCode.trim() } : {}),
        ...(reason === "account_creation" && parsedSeats > 0 ? { seats: parsedSeats } : {}),
        ...(note.trim() ? { message: note.trim() } : {}),
      })
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message. Try again.")
    } finally {
      setSending(false)
    }
  }

  const close = (next: boolean) => {
    onOpenChange(next)
    if (!next && sent) {
      setSent(false)
      setNote("")
      setSeats("")
    }
  }

  return (
    <Sheet open={open} onOpenChange={close}>
      <SheetContent className="overflow-y-auto">
        <div className="flex flex-col gap-gutter-md">
          <div className="border-b border-border pb-gutter-sm">
            <SheetTitle>Contact admin</SheetTitle>
            <SheetDescription>
              Tell the NairaClinic admin what you need and where to reach you. They will reply by email.
            </SheetDescription>
          </div>

          {sent ? (
            <>
              <p role="status" className="rounded-xl bg-light-surface-container-low px-gutter-md py-gutter-sm text-center font-body text-body-sm text-light-on-surface">
                Message sent. The admin will reach out to {email.trim()} soon.
              </p>
              <Button onClick={() => close(false)} className="w-full">
                Done
              </Button>
            </>
          ) : (
            <form onSubmit={submit} className="flex flex-col text-left" noValidate>
              <p className="font-label text-label-md text-light-on-surface">What do you need?</p>
              <div role="radiogroup" aria-label="Reason" className="mt-2 flex flex-wrap gap-2">
                {REASONS.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={reason === item.value}
                    onClick={() => setReason(item.value)}
                    className={cn(
                      "cursor-pointer rounded-full border px-4 py-1.5 font-body text-body-sm transition-colors",
                      reason === item.value
                        ? "border-light-primary bg-primary/10 font-semibold text-light-primary"
                        : "border-light-outline-variant text-light-on-surface-variant hover:bg-muted",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <label htmlFor="contact-name" className="mt-4 font-label text-label-md text-light-on-surface">
                Your name
              </label>
              <Input id="contact-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoComplete="name" className="mt-2 pl-4" />

              <label htmlFor="contact-email" className="mt-4 font-label text-label-md text-light-on-surface">
                Work email
              </label>
              <Input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} autoComplete="email" className="mt-2 pl-4" placeholder="you@company.com" />

              <label htmlFor="contact-org" className="mt-4 font-label text-label-md text-light-on-surface">
                Organization <span className="text-light-on-surface-variant">(optional)</span>
              </label>
              <Input id="contact-org" value={orgName} onChange={(e) => setOrgName(e.target.value)} maxLength={160} className="mt-2 pl-4" placeholder="Company name" />

              {reason === "forgot_password" ? (
                <>
                  <label htmlFor="contact-code" className="mt-4 font-label text-label-md text-light-on-surface">
                    Organization code <span className="text-light-on-surface-variant">(optional)</span>
                  </label>
                  <Input
                    id="contact-code"
                    value={orgCode}
                    onChange={(e) => setOrgCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12))}
                    className="mt-2 pl-4 font-mono tracking-widest"
                    placeholder="ENT-XXXXXX"
                  />
                </>
              ) : null}

              {reason === "account_creation" ? (
                <>
                  <label htmlFor="contact-seats" className="mt-4 font-label text-label-md text-light-on-surface">
                    How many members should the plan cover? <span className="text-light-on-surface-variant">(optional)</span>
                  </label>
                  <Input
                    id="contact-seats"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    className="mt-2 pl-4 font-mono tabular-nums"
                    placeholder="e.g. 50"
                  />
                </>
              ) : null}

              <label htmlFor="contact-note" className="mt-4 font-label text-label-md text-light-on-surface">
                {reason === "other" ? "How can the admin help?" : "Anything the admin should know?"}{" "}
                {reason === "other" ? null : <span className="text-light-on-surface-variant">(optional)</span>}
              </label>
              <textarea
                id="contact-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder={reason === "other" ? "Describe what you need" : "e.g. we need pharmacy and lab covered"}
                className={field}
              />

              {error ? (
                <p role="alert" className="mt-3 font-body text-body-sm text-light-error">
                  {error}
                </p>
              ) : null}
              <Button type="submit" disabled={sending} className="mt-6 w-full">
                {sending ? "Sending…" : "Send to support"}
              </Button>
            </form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
