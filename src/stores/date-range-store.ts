import { create } from "zustand"
import { DEFAULT_RANGE, type DayKey } from "@/lib/date-range"

type DateRangeState = {
  start: DayKey | null
  end: DayKey | null
  setRange: (start: DayKey, end: DayKey) => void
  setStart: (start: DayKey | null) => void
  clearRange: () => void
  resetRange: () => void
}

export const useDateRangeStore = create<DateRangeState>((set) => ({
  start: DEFAULT_RANGE.start,
  end: DEFAULT_RANGE.end,
  setRange: (start, end) => set({ start, end }),
  setStart: (start) => set({ start, end: null }),
  clearRange: () => set({ start: null, end: null }),
  resetRange: () => set({ start: DEFAULT_RANGE.start, end: DEFAULT_RANGE.end }),
}))
