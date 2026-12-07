import Link from "next/link"
import { Plus } from "lucide-react"
import { IconBrandGithub } from "@tabler/icons-react"
import { APP_NAME, COLORS, GITHUB_URL, LICENSE_URL, ROUTES } from "@/lib/constants"
import { NAV_LINKS } from "@/lib/content"
import Magnetic from "@/components/common/Magnetic"
import BackToTop from "./BackToTop"

const PILL =
  "rounded-full bg-white/[0.04] px-4 py-2 text-[13px] text-neutral-400 ring-1 ring-white/[0.08] backdrop-blur-md transition-colors hover:bg-white/[0.08] hover:text-white"

function Wordmark() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 select-none">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="@container">
          <span className="block h-[0.674em] overflow-hidden bg-linear-to-b from-white/[0.11] via-white/[0.05] to-white/0 bg-clip-text pr-[0.04em] text-center text-[36.5cqw] font-semibold leading-none tracking-[-0.04em] text-transparent">
            {APP_NAME.toUpperCase()}
          </span>
        </p>
      </div>
    </div>
  )
}

export default function SiteFooter({ signedIn = false }: { signedIn?: boolean }) {
  const links = [
    ...NAV_LINKS.map((l) => ({ ...l, external: false })),
    signedIn
      ? { href: ROUTES.dashboard, label: "Dashboard", external: false }
      : { href: ROUTES.login, label: "Log in", external: false },
    { href: LICENSE_URL, label: "MIT license", external: true },
  ]

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] text-white md:h-[600px]" style={{ background: COLORS.ink }}>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-size-[64px_64px] mask-[radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
      />
      <div
        aria-hidden
        className="animate-aurora pointer-events-none absolute left-1/2 top-[42%] h-[420px] w-[720px] max-w-[120vw] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(198,243,107,0.14),rgba(198,243,107,0.04)_45%,transparent_70%)] blur-2xl"
      />

      <div className="relative flex h-full flex-col">
        <div className="flex flex-1 flex-col items-center justify-center px-4 pb-40 pt-24 text-center sm:px-6 md:pb-44 md:pt-16">
          <h2 className="max-w-3xl bg-linear-to-b from-white via-white to-neutral-500 bg-clip-text pb-2 text-[40px] font-semibold leading-[1.02] tracking-[-0.04em] text-transparent sm:text-[60px] lg:text-[72px]">
            Your first workflow
            <br />
            is a minute away.
          </h2>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <Link
                href={signedIn ? ROUTES.createWorkflow : ROUTES.signup}
                className="flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-5 text-[14px] font-medium text-neutral-950 shadow-[0_8px_30px_-8px_rgba(198,243,107,0.5)] transition-transform active:scale-[0.98]"
                style={{ background: COLORS.lime }}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-950/10">
                  <Plus className="h-4 w-4" />
                </span>
                {signedIn ? "Build a new workflow" : "Create a free account"}
              </Link>
            </Magnetic>
            <Magnetic>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-full bg-white/[0.06] px-5 py-3 text-[14px] font-medium text-white ring-1 ring-white/10 backdrop-blur-md transition-colors hover:bg-white/10"
              >
                <IconBrandGithub className="h-4 w-4" /> Self-host it
              </a>
            </Magnetic>
          </div>

          <nav aria-label="Footer" className="mt-7 flex flex-wrap items-center justify-center gap-2">
            {links.map((l) =>
              l.external ? (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={PILL}>
                  {l.label}
                </a>
              ) : l.href.startsWith("#") ? (
                <a key={l.href} href={l.href} className={PILL}>
                  {l.label}
                </a>
              ) : (
                <Link key={l.href} href={l.href} className={PILL}>
                  {l.label}
                </Link>
              ),
            )}
          </nav>
        </div>
      </div>

      <Wordmark />

      <div className="absolute inset-x-0 bottom-0 z-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pb-6 sm:px-6">
          <p className="text-[11.5px] font-medium uppercase tracking-[0.2em] text-neutral-500">
            MADE with <span className="text-[13px] text-red-500">♥</span> by <a href="https://pulkitgarg.in" target="_blank" rel="noreferrer" className="underline hover:text-white">Pulkit Garg</a>
          </p>
          <BackToTop />
        </div>
      </div>
    </footer>
  )
}
