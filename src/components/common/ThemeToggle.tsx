"use client"

import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"
import { Icon } from "@/components/common/Icon"

// light by default; one tap flips the whole app to the dark scheme
export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  // mounted only on the client, so the first paint matches the server
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  )
  const dark = mounted && theme === "dark"

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      <Icon name={dark ? "light_mode" : "dark_mode"} className="text-[20px]" />
    </button>
  )
}
