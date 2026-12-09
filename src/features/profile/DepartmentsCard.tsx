"use client"

import { useState } from "react"
import { BrandLoader } from "@/components/BrandLoader"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/common/Icon"
import { useDeleteDepartment, useDepartments } from "@/hooks/use-enterprise-queries"
import { AddDepartmentsSheet } from "@/features/profile/AddDepartmentsSheet"

export function DepartmentsCard() {
  const { data, isLoading } = useDepartments()
  const remove = useDeleteDepartment()
  const [sheetOpen, setSheetOpen] = useState(false)

  return (
    <Card className="gap-gutter-md">
      <div className="flex items-start justify-between gap-gutter-sm">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface">Departments</h2>
          <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">
            The roster and member lists assign from this catalogue. Removing a department clears it on members who had it.
          </p>
        </div>
        <Button variant="secondary" onClick={() => setSheetOpen(true)} className="shrink-0">
          <Icon name="add" className="text-[18px]" />
          Add department
        </Button>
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
              No departments yet. Add the first one with Add department — members can use free text until then.
            </li>
          ) : null}
        </ul>
      )}

      <AddDepartmentsSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        existing={(data ?? []).map((d) => d.name)}
      />
    </Card>
  )
}
