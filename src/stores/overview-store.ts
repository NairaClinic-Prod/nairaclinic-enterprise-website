import { create } from "zustand"

export type Lens = "all" | "hr" | "finance" | "leadership"

type OverviewState = {
  lens: Lens
  drawerOpen: boolean
  setLens: (lens: Lens) => void
  setDrawerOpen: (open: boolean) => void
}

export const useOverviewStore = create<OverviewState>((set) => ({
  lens: "all",
  drawerOpen: false,
  setLens: (lens) => set({ lens }),
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
}))
