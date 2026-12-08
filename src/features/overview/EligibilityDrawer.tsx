"use client"

import { Icon } from "@/components/common/Icon"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { pendingBatches } from "@/data/overview"
import { useOverviewStore } from "@/stores/overview-store"

export function EligibilityDrawer() {
  const open = useOverviewStore((state) => state.drawerOpen)
  const setOpen = useOverviewStore((state) => state.setDrawerOpen)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 pb-gutter-sm">
            <div>
              <SheetTitle>Pending eligibility queue</SheetTitle>
              <SheetDescription>
                48 employees scheduled for Jan 1, 2027 activation
              </SheetDescription>
            </div>
            <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
              <Icon name="close" className="text-[18px]" />
            </SheetClose>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {pendingBatches.map((batch) => (
              <div
                key={batch.department}
                className="flex items-center justify-between rounded-md bg-light-surface-container-low p-gutter-md"
              >
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    {batch.department}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {batch.plan}
                  </p>
                </div>
                <span className="font-mono text-mono-md text-light-secondary tabular-nums">
                  {batch.seats}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-gutter-sm border-t border-light-outline-variant/60 pt-gutter-md">
          <SheetClose render={<Button variant="secondary" />}>Cancel</SheetClose>
          <Button onClick={() => setOpen(false)}>Approve Jan 1 batch</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
