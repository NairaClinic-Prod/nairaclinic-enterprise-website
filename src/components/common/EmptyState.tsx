import { Icon } from "@/components/common/Icon"
import { Card } from "@/components/ui/card"

export function EmptyState({ icon = "insights", title, text }: { icon?: string; title: string; text: string }) {
  return (
    <Card className="items-center gap-gutter-sm p-gutter-lg text-center">
      <span className="grid size-11 place-items-center rounded-full bg-light-surface-container-low text-light-on-surface-variant" aria-hidden="true">
        <Icon name={icon} className="text-[22px]" />
      </span>
      <p className="font-title text-title-md text-light-on-surface">{title}</p>
      <p className="max-w-md font-body text-body-sm text-light-on-surface-variant">{text}</p>
    </Card>
  )
}
