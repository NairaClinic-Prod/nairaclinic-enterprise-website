"use client"

import { useState } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { Icon } from "@/components/common/Icon"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useDepartments, useInviteMember } from "@/hooks/use-enterprise-queries"
import { PhoneField } from "@/components/common/PhoneField"
import { enterpriseLookupUser, type EnterpriseUserPreview } from "@/lib/enterprise-api"
import { cn } from "@/lib/utils"

type Stage =
  | { name: "phone" }
  | { name: "found"; preview: EnterpriseUserPreview; phone: string }
  | { name: "sent"; displayName: string }

// adds a user by phone number: the number is looked up first so staff see
// exactly who they are inviting, then a department is attached to the invite
export function AddEmployeeDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [phone, setPhone] = useState("")
  const [stage, setStage] = useState<Stage>({ name: "phone" })
  const [department, setDepartment] = useState("")
  const [address, setAddress] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const invite = useInviteMember()
  const { data: catalogue } = useDepartments()
  const options = catalogue ?? []

  const reset = () => {
    setPhone("")
    setStage({ name: "phone" })
    setDepartment("")
    setAddress("")
    setBusy(false)
    setError(null)
  }

  const lookUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const digits = phone.replace(/\D/g, "")
    if (digits.length < 7) {
      setError("Enter the member's mobile number, e.g. 0803 123 4567.")
      return
    }
    setBusy(true)
    try {
      const res = await enterpriseLookupUser({ phone: phone.trim() })
      const preview = res?.data?.user ?? null
      if (!preview) {
        setError("No NairaClinic account uses that number yet. Ask them to register first, then invite again.")
        return
      }
      if (preview.alreadyCoveredHere) {
        setError("That person is already covered under this plan.")
        return
      }
      if (preview.coveredElsewhere) {
        setError("That person is already covered under another organization's plan.")
        return
      }
      setDepartment("")
      setAddress("")
      setStage({ name: "found", preview, phone: phone.trim() })
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not look up that number.")
    } finally {
      setBusy(false)
    }
  }

  const send = async () => {
    if (stage.name !== "found") return
    setError(null)
    setBusy(true)
    try {
      const res = await invite.mutateAsync({
        phone: stage.phone,
        department: department.trim() || null,
        address: address.trim() || null,
      })
      setStage({
        name: "sent",
        displayName: stage.preview.name ?? stage.preview.email ?? stage.preview.phone ?? "Member",
      })
      void res
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send that invite.")
    } finally {
      setBusy(false)
    }
  }

  const preview = stage.name === "found" ? stage.preview : null

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (!next) reset()
        onOpenChange(next)
      }}
    >
      <SheetContent>
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-border pb-gutter-sm">
            <div>
              <SheetTitle>Add employee</SheetTitle>
              <SheetDescription>
                Enter their phone number to see who you are inviting, then send the invite.
              </SheetDescription>
            </div>
            <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
              <Icon name="close" className="text-[18px]" />
            </SheetClose>
          </div>

          {stage.name === "phone" ? (
            <form onSubmit={(e) => void lookUp(e)} className="flex flex-col gap-gutter-sm">
              <label htmlFor="add-employee-phone" className="font-label text-label-md text-light-on-surface">
                Phone number
              </label>
              <PhoneField
                id="add-employee-phone"
                value={phone}
                onChange={(full) => { setPhone(full); setError(null) }}
              />
              <Button type="submit" disabled={busy}>
                {busy ? "Adding employee…" : "Add Employee"}
              </Button>
            </form>
          ) : null}

          {stage.name === "found" && preview ? (
            <div className="flex flex-col gap-gutter-md">
              <div className="flex items-center gap-gutter-md rounded-xl border border-border bg-light-surface-container-low p-gutter-md">
                {preview.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview.photoUrl}
                    alt=""
                    className="size-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-light-primary/15 font-title text-title-lg text-light-primary" aria-hidden="true">
                    {(preview.name ?? preview.email ?? preview.phone ?? "?").trim().charAt(0).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-title text-title-md text-light-on-surface">
                    {preview.name ?? preview.email ?? preview.phone ?? "Member"}
                  </p>
                  {preview.name && preview.email ? (
                    <p className="truncate font-body text-body-sm text-light-on-surface-variant">{preview.email}</p>
                  ) : null}
                  <p className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant">{preview.phone}</p>
                </div>
              </div>

              {preview.invited ? (
                <p role="status" className="font-body text-body-sm text-light-primary">
                  That number was already invited and is still pending.
                </p>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  <label htmlFor="add-user-department" className="font-label text-label-md text-light-on-surface">
                    Department
                  </label>
                  {options.length ? (
                    <Select
                      value={options.some((d) => d.name === department) ? department : "__unassigned"}
                      onValueChange={(v) => setDepartment(v === "__unassigned" ? "" : String(v))}
                    >
                      <SelectTrigger id="add-user-department" aria-label="Department">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__unassigned">Unassigned</SelectItem>
                        {options.map((d) => (
                          <SelectItem key={d.id} value={d.name}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  ) : (
                    <Input
                      id="add-user-department"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value.slice(0, 80))}
                      placeholder="e.g. Engineering"
                      className="pl-4"
                    />
                  )}
                  <label htmlFor="add-employee-address" className="font-label text-label-md text-light-on-surface">
                    Home address <span className="text-light-on-surface-variant">(optional)</span>
                  </label>
                  <Input
                    id="add-employee-address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value.slice(0, 500))}
                    placeholder="e.g. 12 Allen Avenue, Ikeja"
                    className="pl-4"
                  />
                  <div className="flex items-center gap-gutter-sm">
                    <Button onClick={() => void send()} disabled={busy || invite.isPending}>
                      {busy || invite.isPending ? "Sending…" : "Send invite"}
                    </Button>
                    <Button variant="secondary" onClick={() => setStage({ name: "phone" })}>
                      Back
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {stage.name === "sent" ? (
            <div className="flex flex-col items-center gap-gutter-sm py-6 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-light-primary/15 text-light-primary" aria-hidden="true">
                <Icon name="check" className="text-[26px]" />
              </span>
              <p className="font-title text-title-md text-light-on-surface">Invite sent to {stage.displayName}</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                They appear below as Invite pending until they accept.
              </p>
              <SheetClose render={<Button variant="secondary" />}>Done</SheetClose>
            </div>
          ) : null}

          {busy && stage.name === "phone" ? (
            <BrandLoader overlay={false} size={40} label="Looking up number" />
          ) : null}

          {error ? (
            <p role="alert" className={cn("font-body text-body-sm text-light-error")}>{error}</p>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
