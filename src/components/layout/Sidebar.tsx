"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { Icon } from "@/components/common/Icon"
import { Badge } from "@/components/ui/badge"
import { brand, navItems, type NavItem } from "@/data/navigation"
import { ThemeToggle } from "@/components/common/ThemeToggle"
import { useEnterpriseContract, useEnterpriseInvites } from "@/hooks/use-enterprise-queries"
import { enterpriseSignOut } from "@/lib/enterprise-api"
import { cn } from "@/lib/utils"
import { useShellStore } from "@/stores/shell-store"

function NavLink({ item, active, badge }: { item: NavItem; active: boolean; badge?: string }) {
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors",
        badge && "justify-between",
        active
          ? "bg-primary text-primary-foreground shadow-[0_0_0_2px_rgb(111_214_166/0.25)]"
          : "text-sidebar-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <Icon name={item.icon} filled={active} className="text-[18px]" />
        <span className="truncate">{item.label}</span>
      </span>
      {badge ? <Badge variant="count">{badge}</Badge> : null}
    </Link>
  )
}

function PlanCard() {
  const { data, isLoading } = useEnterpriseContract()
  const status = data?.contract.status
  const renews = data ? new Date(data.contract.renewsAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" }) : null
  const covered = data?.usage.covered ?? 0
  const pending = data?.usage.pending ?? 0

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
        <span className="text-sm font-semibold text-foreground">
          Enterprise plan
        </span>
        <Badge variant={status === "active" ? "success" : status === "locked" ? "error" : "neutral"}>
          {isLoading ? "…" : status === "active" ? "Active" : status === "locked" ? "Payment overdue" : "Suspended"}
        </Badge>
      </div>
      {isLoading ? (
        <p className="text-[13px] text-muted-foreground">…</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          <li className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <Icon name="group" className="text-[16px] text-light-primary" />
            <span className="tabular-nums">
              {covered.toLocaleString("en-NG")} covered seat{covered === 1 ? "" : "s"}
              {pending > 0 ? ` · ${pending} invite${pending === 1 ? "" : "s"} pending` : ""}
            </span>
          </li>
          <li className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <Icon name="event" className="text-[16px] text-light-primary" />
            <span className="tabular-nums">{renews ? `Renews ${renews}` : "No renewal set"}</span>
          </li>
        </ul>
      )}
    </div>
  )
}

function SignOutButton() {
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const signOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    await enterpriseSignOut()
    router.replace("/login")
    router.refresh()
  }

  return (
    <button
      type="button"
      onClick={() => void signOut()}
      disabled={signingOut}
      className="flex cursor-pointer items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-60"
    >
      <Icon name="logout" className="text-[18px]" />
      <span className="truncate">{signingOut ? "Signing out…" : "Sign out"}</span>
    </button>
  )
}

export function Sidebar() {
  const pathname = usePathname()
  const navOpen = useShellStore((state) => state.navOpen)
  const toggleNav = useShellStore((state) => state.toggleNav)
  const { data: invites } = useEnterpriseInvites()
  const pendingInvites = (invites ?? []).length
  const badgeFor = (href: string) =>
    href === "/eligibility" && pendingInvites > 0 ? String(pendingInvites) : undefined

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
          <div className="flex shrink-0 items-center gap-1">
            <ThemeToggle />
            <button
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={navOpen}
              onClick={toggleNav}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground lg:hidden"
            >
              <Icon name="menu" className="text-[20px]" />
            </button>
          </div>
        </div>

        <nav
          aria-label="Main navigation"
          className={cn("min-h-0 flex-col gap-1 px-3 py-4", navOpen ? "flex" : "hidden lg:flex")}
        >
          {navItems.map((item) => (
            <NavLink key={item.label} item={item} active={pathname === item.href} badge={badgeFor(item.href)} />
          ))}
          <SignOutButton />
        </nav>
      </div>

      <div className="hidden border-t border-border p-4 lg:block">
        <PlanCard />
      </div>
    </aside>
  )
}
