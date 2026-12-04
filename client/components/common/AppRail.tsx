import Link from "next/link"
import { Workflow } from "lucide-react"
import { APP_NAME } from "@/lib/constants"

const ITEM =
  "flex h-10 w-10 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"

export function RailLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link href={href} aria-label={label} title={label} className={ITEM}>
      {children}
    </Link>
  )
}

export function RailButton({ onClick, label, children }: { onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={ITEM}>
      {children}
    </button>
  )
}

export function RailCurrent({ children }: { children: React.ReactNode }) {
  return (
    <span aria-current="page" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white">
      {children}
    </span>
  )
}

export default function AppRail({
  logoHref,
  sticky = false,
  children,
  footer,
}: {
  logoHref: string
  sticky?: boolean
  children: React.ReactNode
  footer?: React.ReactNode
}) {
  return (
    <nav
      className={`hidden w-16 shrink-0 flex-col items-center bg-neutral-950 py-5 sm:flex ${sticky ? "sticky top-0 h-dvh" : ""}`}
    >
      <Link href={logoHref} aria-label={APP_NAME} className="mb-8 flex h-9 w-9 items-center justify-center text-white">
        <Workflow className="h-6 w-6" strokeWidth={2.25} />
      </Link>
      <div className="flex flex-col items-center gap-2">{children}</div>
      {footer && <div className="mt-auto">{footer}</div>}
    </nav>
  )
}
