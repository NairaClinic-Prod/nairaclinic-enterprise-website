export type BarTone = "primary" | "container" | "accent" | "outline" | "variant"
export type TextTone = "default" | "muted" | "primary" | "secondary"

export const barToneClass: Record<BarTone, string> = {
  primary: "bg-light-primary",
  container: "bg-light-primary-container",
  accent: "bg-accent",
  outline: "bg-light-outline",
  variant: "bg-light-surface-variant",
}

export const textToneClass: Record<TextTone, string> = {
  default: "text-light-on-surface",
  muted: "text-light-on-surface-variant",
  primary: "text-light-primary",
  secondary: "text-light-secondary",
}
