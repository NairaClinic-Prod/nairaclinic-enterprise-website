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
        "flex items-center gap-gutter-sm rounded-default px-3 py-2.5 font-label text-label-lg outline-none focus-visible:ring-2 focus-visible:ring-light-primary/40",
        item.badge && "justify-between",
        active
          ? "bg-light-primary text-light-on-primary"
          : "text-light-on-surface-variant transition-colors duration-120 hover:bg-light-surface-container hover:text-light-on-surface"
      )}
    >
      <span className="flex items-center gap-gutter-sm">
        <Icon name={item.icon} filled={active} className="text-[18px]" />
        <span>{item.label}</span>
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
    <aside className="flex w-full shrink-0 flex-col justify-between gap-gutter-lg border-b border-light-outline-variant/60 bg-light-surface-container-low p-gutter-lg lg:min-h-screen lg:w-60 lg:border-r lg:border-b-0">
      <div className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-sm">
          <Link href="/overview" className="flex items-center gap-gutter-sm">
            <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-light-primary">
              <Image src="/icon.png" width={26} height={26} alt="" priority />
            </span>
            <span>
              <span className="block font-headline text-headline-md leading-none text-light-on-surface">
                {brand.name}
              </span>
              <span className="block font-body text-body-sm text-light-on-surface-variant">
                {brand.tagline}
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={navOpen}
            onClick={toggleNav}
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface lg:hidden"
          >
            <Icon name="menu" className="text-[20px]" />
          </button>
        </div>

        <nav
          aria-label="Main navigation"
          className={cn("flex-col gap-1", navOpen ? "flex" : "hidden lg:flex")}
        >
          {navItems.map((item) => (
            <NavLink key={item.label} item={item} active={pathname === item.href} />
          ))}
        </nav>
      </div>

      <div className="hidden flex-col gap-gutter-sm rounded-md border border-light-outline-variant/60 bg-light-surface-container-lowest p-gutter-md lg:flex">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="font-label text-label-md text-light-on-surface">
            {planStatus.tier}
          </span>
          <Badge role="status" className="gap-1">
            {planStatus.status}
          </Badge>
        </div>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {planStatus.sync}
        </p>
        <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          {planStatus.renewal}
        </p>
      </div>
    </aside>
  )
}
