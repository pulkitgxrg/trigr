"use client"

import { Fragment } from "react"
import { MotionConfig, motion } from "motion/react"

const EASE = [0.22, 1, 0.36, 1] as const
const STAGGER_S = 0.07

function Words({ text, offset, className }: { text: string; offset: number; className?: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={`${word}-${i}`}>
      {i > 0 && " "}
      <motion.span
        className={`inline-block ${className ?? ""}`}
        initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: 0.7, ease: EASE, delay: (offset + i) * STAGGER_S }}
      >
        {word}
      </motion.span>
    </Fragment>
  ))
}

export default function HeroHeading({ lead, muted, className }: { lead: string; muted: string; className?: string }) {
  const leadCount = lead.split(" ").length
  return (
    <MotionConfig reducedMotion="user">
      <h1 className={className}>
        <Words text={lead} offset={0} />
        <br />
        <Words text={muted} offset={leadCount} className="text-neutral-400" />
      </h1>
    </MotionConfig>
  )
}
