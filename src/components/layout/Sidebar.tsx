"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Icon } from "@/components/common/Icon"
import { Badge } from "@/components/ui/badge"
import { brand, navItems, planStatus, type NavItem } from "@/data/navigation"
import { cn } from "@/lib/utils"
import { useShellStore } from "@/stores/shell-store"

function NavLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors",
        item.badge && "justify-between",
        active
          ? "bg-primary text-primary-foreground shadow-[0_0_0_2px_rgb(111_214_166/0.25)]"
          : "text-sidebar-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <Icon name={item.icon} filled={active} className="text-[18px]" />
        <span className="truncate">{item.label}</span>
      </span>
      {item.badge ? <Badge variant="count">{item.badge}</Badge> : null}
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const navOpen = useShellStore((state) => state.navOpen)
  const toggleNav = useShellStore((state) => state.toggleNav)

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between overflow-y-auto border-b border-border bg-sidebar text-sidebar-foreground lg:h-screen lg:w-60 lg:overflow-visible lg:border-b-0 lg:border-r">
      <div className="flex min-h-0 flex-col">
        <div className="flex items-center justify-between gap-3 px-5 pb-5 pt-6">
          <Link href="/overview" className="flex min-w-0 items-center gap-3">
            <span className="relative size-9 shrink-0 overflow-hidden rounded-xl shadow-sm ring-1 ring-black/5" aria-hidden="true">
              <Image src="/icon.png" alt="" fill sizes="100px" className="object-contain p-[16%]" priority />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-semibold text-foreground">
                {brand.name}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {brand.tagline}
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={navOpen}
            onClick={toggleNav}
            className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
          >
            <Icon name="menu" className="text-[20px]" />
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className={cn("min-h-0 flex-col gap-1 px-3 py-4", navOpen ? "flex" : "hidden lg:flex")}
        >
          {navItems.map((item) => (
            <NavLink key={item.label} item={item} active={pathname === item.href} />
          ))}
        </nav>
      </div>

      <div className="hidden border-t border-border p-4 lg:block">
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-foreground">
              {planStatus.tier}
            </span>
            <Badge role="status">
              {planStatus.status}
            </Badge>
          </div>
          <p className="text-[13px] text-muted-foreground">
            {planStatus.sync}
          </p>
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            {planStatus.renewal}
          </p>
        </div>
      </div>
    </aside>
  )
}
