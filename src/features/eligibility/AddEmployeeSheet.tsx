"use client"

import { useState } from "react"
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
import { cn } from "@/lib/utils"

// Nigerian mobile numbers: 0803…, +234803…, 234803… → normalized to +2348012345678
const normalizeNgPhone = (raw: string): string | null => {
  const digits = raw.replace(/\D/g, "")
  const local = digits.replace(/^(234|0)/, "")
  if (!/^[789][01]\d{8}$/.test(local)) return null
  return `+234${local}`
}

export function AddEmployeeSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [phone, setPhone] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [added, setAdded] = useState<string | null>(null)

  const close = (next: boolean) => {
    if (!next) {
      setPhone("")
      setError(null)
      setAdded(null)
    }
    onOpenChange(next)
  }

  const submit = () => {
    const normalized = normalizeNgPhone(phone)
    if (!normalized) {
      setError("Enter a valid Nigerian mobile number, e.g. 0803 123 4567.")
      return
    }
    // TODO: POST to the roster endpoint when it exists; the demo roster is static.
    setError(null)
    setAdded(normalized)
  }

  return (
    <Sheet open={open} onOpenChange={close}>
      <SheetContent>
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-border pb-gutter-sm">
            <div>
              <SheetTitle>Add employee</SheetTitle>
              <SheetDescription>
                They join with just their phone number — we text them an invite.
              </SheetDescription>
            </div>
            <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
              <Icon name="close" className="text-[18px]" />
            </SheetClose>
          </div>

          {added ? (
            <div className="flex flex-col items-start gap-gutter-sm rounded-md bg-light-surface-container-low p-gutter-md">
              <span className="grid size-10 place-items-center rounded-full bg-primary/15 text-light-primary">
                <Icon name="check" className="text-[22px]" />
              </span>
              <p className="font-title text-title-md text-light-on-surface">Invite sent</p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {added} will receive an SMS invite to join your plan.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              <label htmlFor="add-employee-phone" className="font-label text-label-md text-light-on-surface">
                Phone number
              </label>
              <Input
                id="add-employee-phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0803 123 4567"
                value={phone}
                maxLength={18}
                onChange={(event) => {
                  setPhone(event.target.value)
                  setError(null)
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") submit()
                }}
                aria-invalid={Boolean(error)}
                className="pl-4"
              />
              {error ? (
                <p role="alert" className="font-body text-body-sm text-light-error">
                  {error}
                </p>
              ) : (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Nigerian mobile numbers only, e.g. 0803 123 4567 or +234 803 123 4567.
                </p>
              )}
            </div>
          )}
        </div>

        <div className={cn("flex items-center justify-end gap-gutter-sm border-t border-border pt-gutter-md")}>
          {added ? (
            <SheetClose render={<Button />}>Done</SheetClose>
          ) : (
            <>
              <SheetClose render={<Button variant="secondary" />}>Cancel</SheetClose>
              <Button onClick={submit}>Send invite</Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
