"use client"

import { useState } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Icon } from "@/components/common/Icon"
import { useCreateDepartment, useDeleteDepartment, useDepartments } from "@/hooks/use-enterprise-queries"

export function DepartmentsCard() {
  const { data, isLoading } = useDepartments()
  const create = useCreateDepartment()
  const remove = useDeleteDepartment()
  const [name, setName] = useState("")
  const [error, setError] = useState<string | null>(null)

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const value = name.trim()
    if (!value) return
    try {
      await create.mutateAsync(value)
      setName("")
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Couldn't add. Try again.")
    }
  }

  return (
    <Card className="gap-gutter-md">
      <div>
        <h2 className="font-title text-title-lg text-light-on-surface">Departments</h2>
        <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
          The roster and member lists assign from this catalogue. Removing a department clears it on members who had it.
        </p>
      </div>

      {isLoading ? (
        <BrandLoader overlay={false} size={48} label="Loading departments…" />
      ) : (
        <ul className="flex flex-col">
          {(data ?? []).map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-2 border-b border-border py-2 last:border-b-0">
              <span className="font-body text-body-md text-light-on-surface">{d.name}</span>
              <button
                type="button"
                disabled={remove.isPending}
                onClick={() => remove.mutate(d.id)}
                className="grid size-8 place-items-center rounded-lg text-light-on-surface-variant transition-colors hover:bg-destructive/10 hover:text-light-error disabled:opacity-50"
                aria-label={`Remove ${d.name}`}
              >
                <Icon name="delete" className="text-[18px]" />
              </button>
            </li>
          ))}
          {(data ?? []).length === 0 ? (
            <li className="py-4 text-center font-body text-body-sm text-light-on-surface-variant">
              No departments yet. Add the first one below — members can use free text until then.
            </li>
          ) : null}
        </ul>
      )}

      <form onSubmit={add} className="flex items-center gap-gutter-sm">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 80))}
          placeholder="e.g. Client Success"
          className="h-11 max-w-72 rounded-xl"
          aria-label="New department name"
        />
        <Button type="submit" disabled={create.isPending || !name.trim()}>
          {create.isPending ? "Adding…" : "Add"}
        </Button>
      </form>
      {error ? <p role="alert" className="font-body text-body-sm text-light-error">{error}</p> : null}
    </Card>
  )
}
