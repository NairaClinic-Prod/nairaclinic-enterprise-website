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
import { useEnterpriseRoster } from "@/hooks/use-enterprise-queries"
import { useOverviewStore } from "@/stores/overview-store"

export function EligibilityDrawer() {
  const open = useOverviewStore((state) => state.drawerOpen)
  const setOpen = useOverviewStore((state) => state.setDrawerOpen)
  const { data: roster } = useEnterpriseRoster()
  const pending = (roster ?? []).filter(
    (m) => m.membershipActive && m.accountActive && (!m.twoFactorEnabled || m.locked),
  )

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent>
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm border-b border-border pb-gutter-sm">
            <div>
              <SheetTitle>Seats needing attention</SheetTitle>
              <SheetDescription>
                {pending.length ? `${pending.length} staff member${pending.length === 1 ? "" : "s"} need${pending.length === 1 ? "s" : ""} a nudge` : "Everyone is set up"}
              </SheetDescription>
            </div>
            <SheetClose render={<Button variant="icon" aria-label="Close panel" />}>
              <Icon name="close" className="text-[18px]" />
            </SheetClose>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {pending.length ? (
              pending.map((m) => (
                <div
                  key={m.userId}
                  className="flex items-center justify-between rounded-md bg-light-surface-container-low p-gutter-md"
                >
                  <div>
                    <p className="font-title text-title-md text-light-on-surface">
                      {m.name ?? m.email ?? "Staff member"}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {m.email ?? m.phone ?? ""}
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant">
                    {m.locked ? "Locked" : "2FA pending"}
                  </span>
                </div>
              ))
            ) : (
              <p className="py-6 text-center font-body text-body-sm text-light-on-surface-variant">
                No seats need attention right now.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-gutter-sm border-t border-border pt-gutter-md">
          <SheetClose render={<Button variant="secondary" />}>Done</SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  )
}
