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
import { useCreateDepartment } from "@/hooks/use-enterprise-queries"

// bulk-adds departments: names are staged as chips with Enter, then the Add
// button creates them all one by one
export function AddDepartmentsSheet({
  open,
  onOpenChange,
  existing,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  existing: string[]
}) {
  const create = useCreateDepartment()
  const [draft, setDraft] = useState("")
  const [staged, setStaged] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const known = new Set([...existing, ...staged].map((n) => n.toLowerCase()))

  const reset = () => {
    setDraft("")
    setStaged([])
    setBusy(false)
    setError(null)
  }

  const stage = () => {
    const value = draft.trim().slice(0, 80)
    if (!value) return
    if (known.has(value.toLowerCase())) {
      setError(`"${value}" is already in the list.`)
      return
    }
    setError(null)
    setStaged((prev) => [...prev, value])
    setDraft("")
  }

  const unstage = (name: string) => {
    setStaged((prev) => prev.filter((n) => n !== name))
  }

  const addAll = async () => {
    if (!staged.length || busy) return
    setBusy(true)
    setError(null)
    const failed: string[] = []
    for (const name of staged) {
      try {
        await create.mutateAsync(name)
      } catch {
        failed.push(name)
      }
    }
    if (failed.length) {
      setStaged(failed)
      setError(`Could not add: ${failed.join(", ")}. Try again.`)
      setBusy(false)
      return
    }
    reset()
    onOpenChange(false)
  }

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
              <SheetTitle>Add departments</SheetTitle>
              <SheetDescription>
                Type a name and press Enter to stage it. Add creates them all at once.
              </SheetDescription>
            </div>
            <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
              <Icon name="close" className="text-[18px]" />
            </SheetClose>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <label htmlFor="add-departments-draft" className="font-label text-label-md text-light-on-surface">
              Department name
            </label>
            <Input
              id="add-departments-draft"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value.slice(0, 80))
                setError(null)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  stage()
                }
              }}
              placeholder="e.g. Client Success"
              className="pl-4"
              autoFocus
            />
          </div>

          {staged.length ? (
            <ul aria-label="Staged departments" className="flex flex-wrap gap-gutter-sm">
              {staged.map((name) => (
                <li
                  key={name}
                  className="flex items-center gap-1.5 rounded-full bg-light-surface-container-low py-1.5 pr-2 pl-4 font-body text-body-sm text-light-on-surface"
                >
                  <span className="max-w-48 truncate">{name}</span>
                  <button
                    type="button"
                    onClick={() => unstage(name)}
                    aria-label={`Remove ${name}`}
                    className="grid size-6 cursor-pointer place-items-center rounded-full text-light-on-surface-variant transition-colors hover:bg-light-surface-variant hover:text-light-on-surface"
                  >
                    <Icon name="close" className="text-[16px]" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Nothing staged yet — type a name above and press Enter.
            </p>
          )}

          {error ? (
            <p role="alert" className="font-body text-body-sm text-light-error">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-gutter-sm border-t border-border pt-gutter-md">
          <SheetClose render={<Button variant="secondary" />}>Cancel</SheetClose>
          <Button onClick={() => void addAll()} disabled={busy || !staged.length}>
            {busy ? "Adding…" : staged.length ? `Add ${staged.length} department${staged.length === 1 ? "" : "s"}` : "Add"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
