import { create } from "zustand"

type ShellState = {
  navOpen: boolean
  toggleNav: () => void
}

export const useShellStore = create<ShellState>((set) => ({
  navOpen: false,
  toggleNav: () => set((state) => ({ navOpen: !state.navOpen })),
}))
