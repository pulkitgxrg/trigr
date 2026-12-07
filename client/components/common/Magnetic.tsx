"use client"

import { useRef } from "react"
import { motion, useReducedMotion, useSpring } from "motion/react"

const SPRING = { stiffness: 180, damping: 12, mass: 0.6 }

export default function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotion()
  const x = useSpring(0, SPRING)
  const y = useSpring(0, SPRING)

  const follow = (e: React.PointerEvent) => {
    const el = ref.current
    if (!el || reduce || e.pointerType !== "mouse") return
    const r = el.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }

  const release = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.span ref={ref} className="inline-flex" style={{ x, y }} onPointerMove={follow} onPointerLeave={release}>
      {children}
    </motion.span>
  )
}
