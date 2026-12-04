import Link from "next/link"
import { GITHUB_URL, ROUTES } from "@/lib/constants"
import { NAV_LINKS } from "@/lib/content"
import Logo from "./Logo"

const NAV_LINK = "text-[14px] text-neutral-600 transition-colors hover:text-neutral-950"
const PRIMARY =
  "rounded-full bg-neutral-950 px-4 py-2.5 text-[13.5px] font-medium text-white transition-transform active:scale-[0.98]"

export default function SiteNav({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className={NAV_LINK}>
              {l.label}
            </a>
          ))}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer" className={NAV_LINK}>
            GitHub
          </a>
        </nav>
        <div className="flex items-center gap-2 sm:gap-4">
          {signedIn ? (
            <Link href={ROUTES.dashboard} className={PRIMARY}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link href={ROUTES.login} className="px-2 text-[14px] text-neutral-700 transition-colors hover:text-neutral-950">
                Log in
              </Link>
              <Link href={ROUTES.signup} className={PRIMARY}>
                Get started free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
