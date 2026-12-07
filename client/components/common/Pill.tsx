import Link from "next/link"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

type Variant = "dark" | "light" | "soft" | "muted" | "danger"
type Size = "sm" | "md"

const BASE =
  "inline-flex shrink-0 items-center justify-center rounded-full font-medium transition-[color,background-color,transform] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60"

const SIZES: Record<Size, string> = {
  sm: "h-8 gap-1.5 px-3 text-[12px]",
  md: "h-10 gap-2 px-4 text-[13px]",
}

const VARIANTS: Record<Variant, string> = {
  dark: "bg-neutral-950 text-white hover:bg-neutral-800",
  light: "bg-white text-neutral-900 ring-1 ring-black/5 hover:bg-neutral-100",
  soft: "bg-neutral-100 text-neutral-700 hover:bg-neutral-950 hover:text-white",
  muted: "bg-neutral-100 text-neutral-800 hover:bg-neutral-200",
  danger: "bg-red-600 text-white hover:bg-red-700",
}

type Style = { variant?: Variant; size?: Size }

export const pillClass = ({ variant = "dark", size = "md" }: Style = {}, className?: string) =>
  cn(BASE, SIZES[size], VARIANTS[variant], className)

export function PillButton({ variant, size, className, type = "button", ...props }: Style & ComponentProps<"button">) {
  return <button type={type} className={pillClass({ variant, size }, className)} {...props} />
}

export function PillLink({ variant, size, className, ...props }: Style & ComponentProps<typeof Link>) {
  return <Link className={pillClass({ variant, size }, className)} {...props} />
}
