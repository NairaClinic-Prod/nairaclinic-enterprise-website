import type { ReactNode } from "react"

type SectionHeadingProps = {
  title: string
  description: string
  aside?: ReactNode
}

export function SectionHeading({ title, description, aside }: SectionHeadingProps) {
  return (
    <div className="flex flex-col justify-between gap-gutter-sm sm:flex-row sm:items-end">
      <div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          {title}
        </h2>
        <p className="font-body text-body-sm text-light-on-surface-variant">
          {description}
        </p>
      </div>
      {aside}
    </div>
  )
}
