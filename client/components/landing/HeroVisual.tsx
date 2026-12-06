"use client"

import { useEffect, useRef, useState } from "react"
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "motion/react"
import { Check, Loader2 } from "lucide-react"
import { HERO_FINISHED_STATUS, HERO_STEPS } from "@/lib/content"
import { HERO_CLOUDS, HERO_HILLS, HERO_SKY, NOISE_DATA_URI } from "@/lib/svg"
import Tile from "@/components/common/Tile"
import { COLORS } from "@/lib/constants"

const DONE = COLORS.ink
const PENDING = "#e4e4df"
const SPIN = "#6b6b68"
const STAGE_MS = [1500, 1500, 1700, 2600]
const RESET_STAGE = -1
const RESET_MS = 450
const FINISHED = HERO_STEPS.length
const STILL_STAGE = 2
const EASE = [0.22, 1, 0.36, 1] as const

type Status = "pending" | "running" | "done"

const statusOf = (i: number, stage: number): Status => (i < stage ? "done" : i === stage ? "running" : "pending")

function useRunStage(active: boolean) {
  const [stage, setStage] = useState(0)
  useEffect(() => {
    if (!active) return
    const delay = stage === RESET_STAGE ? RESET_MS : STAGE_MS[stage]
    const timer = setTimeout(() => setStage((s) => (s >= FINISHED ? RESET_STAGE : s + 1)), delay)
    return () => clearTimeout(timer)
  }, [stage, active])
  return stage
}

function Hills() {
  return (
    <svg className="absolute inset-x-0 bottom-0 h-[55%] w-full" viewBox={HERO_HILLS.viewBox} preserveAspectRatio="none">
      <defs>
        {HERO_HILLS.layers.map((l) => (
          <linearGradient key={l.id} id={l.id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={l.from} />
            <stop offset="1" stopColor={l.to} />
          </linearGradient>
        ))}
      </defs>
      {HERO_HILLS.layers.map((l) => (
        <path key={l.id} d={l.d} fill={`url(#${l.id})`} opacity={l.opacity} />
      ))}
    </svg>
  )
}

function GlassChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-[12px] font-medium text-neutral-200 ring-1 ring-white/10 backdrop-blur-md">
      {children}
    </span>
  )
}

function StepTile({ index, status, still }: { index: number; status: Status; still: boolean }) {
  const { icon: Icon, bg } = HERO_STEPS[index]
  return (
    <span className="relative">
      {status === "running" && !still && (
        <motion.span
          className="absolute inset-0 rounded-[14px]"
          style={{ background: bg }}
          initial={{ opacity: 0.7, scale: 1 }}
          animate={{ opacity: 0, scale: 1.35 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
        />
      )}
      <motion.span
        className="relative block"
        animate={{ scale: status === "running" && !still ? 1.06 : 1, opacity: status === "pending" ? 0.55 : 1 }}
        transition={{ duration: 0.35, ease: EASE }}
      >
        <Tile bg={bg}>
          <Icon className="h-5 w-5" stroke={1.6} />
        </Tile>
      </motion.span>
    </span>
  )
}

function Connector({ filled, still }: { filled: boolean; still: boolean }) {
  return (
    <span className="relative h-px flex-1 overflow-hidden bg-neutral-200">
      <motion.span
        className="absolute inset-0 origin-left"
        style={{ background: DONE }}
        initial={false}
        animate={{ scaleX: filled ? 1 : 0 }}
        transition={{ duration: still ? 0 : filled ? 0.45 : 0.25, ease: EASE }}
      />
    </span>
  )
}

function ProgressBar({ index, status, still }: { index: number; status: Status; still: boolean }) {
  const fillMs = STAGE_MS[index] * 0.85
  const width = status === "pending" ? "0%" : "100%"
  const duration = still ? 0 : status === "running" ? fillMs / 1000 : 0.3
  return (
    <span className="relative flex-1 overflow-hidden rounded-full" style={{ background: PENDING }}>
      <motion.span
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ background: DONE }}
        initial={false}
        animate={{ width, opacity: status === "running" ? 0.85 : 1 }}
        transition={{ width: { duration, ease: status === "running" ? "linear" : EASE }, opacity: { duration: 0.2 } }}
      />
    </span>
  )
}

function StepLabel({ index, status, still }: { index: number; status: Status; still: boolean }) {
  const step = HERO_STEPS[index]
  const text = status === "done" ? step.done : step.running
  return (
    <span className="relative h-4 overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={status}
          className={`absolute inset-0 flex items-center gap-1 ${status === "pending" ? "text-neutral-400" : ""}`}
          initial={still ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={still ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: EASE }}
        >
          {status === "done" ? (
            <Check className="h-3 w-3" style={{ color: DONE }} />
          ) : status === "running" ? (
            <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" style={{ color: SPIN }} />
          ) : (
            <span className="h-2 w-2 rounded-full border border-neutral-300" />
          )}
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function RunCard({ stage, still }: { stage: number; still: boolean }) {
  return (
    <div className="rounded-[22px] bg-white/[0.06] p-2.5 ring-1 ring-white/10 backdrop-blur-xl">
      <div className="flex items-center justify-between px-2.5 pb-2.5 pt-1.5">
        <p className="text-[12px] font-medium text-neutral-200">Order paid → email & Slack</p>
        <span className="flex items-center gap-1.5 text-[11px] text-neutral-400">
          <span className="relative flex h-1.5 w-1.5">
            {!still && (
              <motion.span
                className="absolute inset-0 rounded-full"
                style={{ background: COLORS.lime }}
                animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <span className="relative h-1.5 w-1.5 rounded-full" style={{ background: COLORS.lime }} />
          </span>
          Live run
        </span>
      </div>
      <div className="rounded-[16px] bg-white p-4 shadow-[0_10px_30px_-18px_rgba(0,0,0,.6)]">
        <div className="flex items-center gap-2">
          {HERO_STEPS.map((_, i) => (
            <div key={i} className="contents">
              {i > 0 && <Connector filled={i <= stage} still={still} />}
              <StepTile index={i} status={statusOf(i, stage)} still={still} />
            </div>
          ))}
        </div>
        <div className="mt-4 flex h-2 gap-1">
          {HERO_STEPS.map((_, i) => (
            <ProgressBar key={i} index={i} status={statusOf(i, stage)} still={still} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-neutral-600">
          {HERO_STEPS.map((_, i) => (
            <StepLabel key={i} index={i} status={statusOf(i, stage)} still={still} />
          ))}
        </div>
      </div>
    </div>
  )
}

function StatusPill({ stage, still }: { stage: number; still: boolean }) {
  const finished = stage >= FINISHED
  const current = HERO_STEPS[Math.min(Math.max(stage, 0), FINISHED - 1)]
  const StepIcon = current.icon
  const text = finished ? HERO_FINISHED_STATUS : current.status
  const swap = still ? false : { opacity: 0, scale: 0.6 }
  return (
    <div className="mt-3 flex items-center gap-2">
      <span
        className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white/[0.07] ring-1 ring-white/10 backdrop-blur-md"
        style={{ color: COLORS.lime }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={finished ? "done" : Math.max(stage, 0)}
            className="flex"
            initial={swap}
            animate={{ opacity: 1, scale: 1 }}
            exit={still ? undefined : { opacity: 0, scale: 0.6 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {finished ? <Check className="h-4 w-4" strokeWidth={2.4} /> : <StepIcon className="h-4 w-4" stroke={1.8} />}
          </motion.span>
        </AnimatePresence>
      </span>
      <motion.span
        layout={!still}
        className="overflow-hidden rounded-full px-4 py-2 text-[12px] font-medium text-neutral-950"
        style={{ background: COLORS.lime }}
        transition={{ layout: { duration: 0.3, ease: EASE } }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={text}
            className="block whitespace-nowrap"
            initial={still ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={still ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE }}
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </div>
  )
}

export default function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.3 })
  const prefersReduced = useReducedMotion()
  const [reduce, setReduce] = useState(false)
  useEffect(() => setReduce(!!prefersReduced), [prefersReduced])
  const liveStage = useRunStage(inView && !reduce)
  const stage = reduce ? STILL_STAGE : liveStage

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={ref}
        aria-hidden
        className="relative mx-auto mt-16 aspect-[4/5] w-full max-w-[1120px] overflow-hidden rounded-[28px] sm:mt-20 sm:aspect-[16/10] sm:rounded-[36px] lg:aspect-[16/8.5]"
        style={{ background: HERO_SKY }}
      >
        {HERO_CLOUDS.map((c) => (
          <div key={c.className} className={`absolute inset-x-0 blur-2xl ${c.className}`} style={{ background: c.background }} />
        ))}
        <Hills />
        <div className="absolute inset-0 opacity-[.22] mix-blend-overlay" style={{ backgroundImage: NOISE_DATA_URI }} />

        <div className="absolute inset-0 flex items-center justify-center p-5">
          <motion.div
            className="w-full max-w-[420px]"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
          >
            <div className="mb-3 flex items-center gap-2">
              <GlassChip>New workflow</GlassChip>
              <GlassChip>Run history</GlassChip>
            </div>
            <RunCard stage={stage} still={reduce} />
            <StatusPill stage={stage} still={reduce} />
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  )
}
