import Link from "next/link"
import { IconBrandGithub } from "@tabler/icons-react"
import { APP_NAME, COLORS, GITHUB_URL, LICENSE_URL, ROUTES } from "@/lib/constants"
import Logo from "./Logo"

const LINK = "block text-neutral-500 hover:text-neutral-950"

export default function SiteFooter() {
  return (
    <footer className="border-t border-black/[0.05]" style={{ background: COLORS.page }}>
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-3 text-[13.5px] leading-relaxed text-neutral-500">
            Open-source workflow automation. Webhooks in; email, Slack, Discord and API calls out.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-[13.5px] sm:grid-cols-3">
          <div className="space-y-2.5">
            <p className="font-medium text-neutral-900">Product</p>
            <a href="#how" className={LINK}>How it works</a>
            <a href="#builder" className={LINK}>Builder</a>
            <a href="#integrations" className={LINK}>Integrations</a>
          </div>
          <div className="space-y-2.5">
            <p className="font-medium text-neutral-900">Account</p>
            <Link href={ROUTES.signup} className={LINK}>Sign up</Link>
            <Link href={ROUTES.login} className={LINK}>Log in</Link>
            <Link href={ROUTES.dashboard} className={LINK}>Dashboard</Link>
          </div>
          <div className="space-y-2.5">
            <p className="font-medium text-neutral-900">Source</p>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-neutral-500 hover:text-neutral-950">
              <IconBrandGithub className="h-4 w-4" /> GitHub
            </a>
            <a href={LICENSE_URL} target="_blank" rel="noreferrer" className={LINK}>MIT license</a>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-6xl border-t border-black/[0.05] px-4 py-6 text-[12.5px] text-neutral-400 sm:px-6">
        © {new Date().getFullYear()} {APP_NAME}
      </div>
    </footer>
  )
}
