import { Icon } from "@/components/common/Icon"

export function DateRangeChip({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-label-md text-light-on-surface transition-colors duration-120 outline-none hover:bg-light-surface-container-low focus-visible:ring-2 focus-visible:ring-light-primary/40"
    >
      <Icon name="calendar_today" className="text-[16px] text-light-primary" />
      <span>{label}</span>
    </button>
  )
}
