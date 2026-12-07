"use client"

import { ArrowUp } from "lucide-react"

export default function BackToTop() {
  const scrollUp = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
  }

  return (
    <button
      type="button"
      onClick={scrollUp}
      aria-label="Back to top"
      className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.06] text-neutral-300 ring-1 ring-white/10 backdrop-blur-md transition-colors hover:bg-white/10 hover:text-white"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  )
}
