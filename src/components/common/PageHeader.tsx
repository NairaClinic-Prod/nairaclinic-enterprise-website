import type { ReactNode } from "react"

type PageHeaderProps = {
  title: string
  description: string
  actions?: ReactNode
  children?: ReactNode
}

export function PageHeader({
  title,
  description,
  actions,
  children,
}: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-gutter-md">
      <div className="flex flex-col justify-between gap-gutter-md md:flex-row md:items-end">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-balance text-light-on-surface">
            {title}
          </h1>
          <p className="font-body text-body-md text-pretty text-light-on-surface-variant">
            {description}
          </p>
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-gutter-sm">
            {actions}
          </div>
        ) : null}
      </div>
      {children}
    </header>
  )
}
