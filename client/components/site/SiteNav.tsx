"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { MotionConfig, motion, useMotionValueEvent, useScroll } from "motion/react"
import { GITHUB_URL, ROUTES } from "@/lib/constants"
import { NAV_LINKS } from "@/lib/content"
import Logo from "./Logo"

const SHRINK_AFTER_PX = 100
const SPRING = { type: "spring", stiffness: 200, damping: 50 } as const
const FLOATING_SHADOW =
  "0 0 24px rgba(34,42,53,0.06), 0 1px 1px rgba(0,0,0,0.05), 0 0 0 1px rgba(34,42,53,0.04), 0 0 4px rgba(34,42,53,0.08), 0 16px 68px rgba(47,48,55,0.05)"
const RESTING_SHADOW =
  "0 0 0px rgba(34,42,53,0), 0 0px 0px rgba(0,0,0,0), 0 0 0 0px rgba(34,42,53,0), 0 0 0px rgba(34,42,53,0), 0 0px 0px rgba(47,48,55,0)"

const LINKS = [...NAV_LINKS.map((l) => ({ ...l, external: false })), { href: GITHUB_URL, label: "GitHub", external: true }]

const PRIMARY =
  "rounded-full bg-neutral-950 px-4 py-2.5 text-[13.5px] font-medium text-white transition-transform active:scale-[0.98]"

function useShrunk() {
  const { scrollY } = useScroll()
  const [shrunk, setShrunk] = useState(false)
  useEffect(() => setShrunk(window.scrollY > SHRINK_AFTER_PX), [])
  useMotionValueEvent(scrollY, "change", (y) => setShrunk(y > SHRINK_AFTER_PX))
  return shrunk
}

function NavLinks() {
  const [hovered, setHovered] = useState<string | null>(null)
  return (
    <nav aria-label="Main" className="hidden items-center md:flex" onMouseLeave={() => setHovered(null)}>
      {LINKS.map((l) => (
        <a
          key={l.href}
          href={l.href}
          {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}
          onMouseEnter={() => setHovered(l.href)}
          onFocus={() => setHovered(l.href)}
          onBlur={() => setHovered(null)}
          className="relative rounded-full px-3.5 py-2 text-[14px] text-neutral-600 transition-colors hover:text-neutral-950"
        >
          {hovered === l.href && (
            <motion.span layoutId="nav-hover" className="absolute inset-0 rounded-full bg-neutral-100" transition={SPRING} />
          )}
          <span className="relative">{l.label}</span>
        </a>
      ))}
    </nav>
  )
}

export default function SiteNav({ signedIn = false }: { signedIn?: boolean }) {
  const shrunk = useShrunk()

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        className="sticky top-0 z-50 h-16 border-b"
        initial={false}
        animate={{
          backgroundColor: shrunk ? "rgba(255,255,255,0)" : "rgba(255,255,255,1)",
          borderColor: shrunk ? "rgba(0,0,0,0)" : "rgba(0,0,0,0.06)",
        }}
        transition={{ duration: 0.2 }}
      >
        <div className="px-4 sm:px-6">
          <motion.div
            className="mx-auto flex w-full items-center justify-between rounded-full"
            initial={false}
            animate={{
              maxWidth: shrunk ? 780 : 1104,
              height: shrunk ? 56 : 64,
              y: shrunk ? 12 : 0,
              paddingLeft: shrunk ? 20 : 0,
              paddingRight: shrunk ? 8 : 0,
              backgroundColor: shrunk ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0)",
              backdropFilter: shrunk ? "blur(12px)" : "blur(0px)",
              boxShadow: shrunk ? FLOATING_SHADOW : RESTING_SHADOW,
            }}
            transition={SPRING}
          >
            <Logo />
            <NavLinks />
            <div className="flex items-center gap-2 sm:gap-4">
              {signedIn ? (
                <Link href={ROUTES.dashboard} className={PRIMARY}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href={ROUTES.login}
                    className="px-2 text-[14px] text-neutral-700 transition-colors hover:text-neutral-950"
                  >
                    Log in
                  </Link>
                  <Link href={ROUTES.signup} className={PRIMARY}>
                    Get started free
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </div>
      </motion.header>
    </MotionConfig>
  )
}
