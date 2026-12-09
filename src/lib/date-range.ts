// Single configuration for the reporting date range used all over the project.
// Every date chip reads and writes the same range, so picking dates on one
// page updates the label everywhere.

export type DayKey = string // yyyy-mm-dd

export const DEFAULT_RANGE: { start: DayKey; end: DayKey } = {
  start: "2026-10-01",
  end: "2026-12-07",
}

export const toKey = (d: Date): DayKey =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

export const parseKey = (key: DayKey): Date => {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(y!, m! - 1, d!)
}

export const todayKey = (): DayKey => toKey(new Date())

export const shortLabel = (key: DayKey): string =>
  parseKey(key).toLocaleDateString("en-NG", { month: "short", day: "numeric", year: "numeric" })

export const rangeLabel = (start: DayKey, end: DayKey): string =>
  `${shortLabel(start)} – ${shortLabel(end)}`
