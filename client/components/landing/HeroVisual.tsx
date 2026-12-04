import { Check, Loader2 } from "lucide-react"
import { IconCurrencySolana } from "@tabler/icons-react"
import { HERO_STEPS } from "@/lib/content"
import { HERO_CLOUDS, HERO_HILLS, HERO_SKY, NOISE_DATA_URI } from "@/lib/svg"
import Tile from "@/components/common/Tile"

const PURPLE = "#5b32c4"
const PURPLE_SOFT = "#b7a6f0"
const PURPLE_SPIN = "#8a6be0"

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
    <span className="rounded-full bg-white/25 px-3.5 py-1.5 text-[12px] font-medium text-white ring-1 ring-white/40 backdrop-blur-md">
      {children}
    </span>
  )
}

function RunCard() {
  return (
    <div className="rounded-[22px] bg-white/45 p-2.5 ring-1 ring-white/60 backdrop-blur-xl">
      <div className="flex items-center justify-between px-2.5 pb-2.5 pt-1.5">
        <p className="text-[12px] font-medium text-neutral-800">Order paid → notify & pay out</p>
        <span className="text-[11px] text-neutral-600">Live run</span>
      </div>
      <div className="rounded-[16px] bg-white p-4 shadow-[0_10px_30px_-18px_rgba(60,20,120,.45)]">
        <div className="flex items-center gap-2">
          {HERO_STEPS.map(({ icon: Icon, bg }, i) => (
            <div key={i} className="contents">
              {i > 0 && <span className="h-px flex-1 bg-neutral-200" />}
              <Tile bg={bg}>
                <Icon className="h-5 w-5" stroke={1.6} />
              </Tile>
            </div>
          ))}
        </div>
        <div className="mt-4 flex h-2 gap-1 overflow-hidden rounded-full">
          {HERO_STEPS.map((s, i) => (
            <span key={i} className="flex-1 rounded-full" style={{ background: s.done ? PURPLE : PURPLE_SOFT }} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-neutral-600">
          {HERO_STEPS.map((s) => (
            <span key={s.label} className="flex items-center gap-1">
              {s.done ? (
                <Check className="h-3 w-3" style={{ color: PURPLE }} />
              ) : (
                <Loader2 className="h-3 w-3 animate-spin motion-reduce:animate-none" style={{ color: PURPLE_SPIN }} />
              )}
              {s.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function HeroVisual() {
  return (
    <div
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
        <div className="w-full max-w-[420px]">
          <div className="mb-3 flex items-center gap-2">
            <GlassChip>New workflow</GlassChip>
            <GlassChip>Run history</GlassChip>
          </div>
          <RunCard />
          <div className="mt-3 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/30 text-white ring-1 ring-white/50 backdrop-blur-md">
              <IconCurrencySolana className="h-4 w-4" stroke={1.8} />
            </span>
            <span className="rounded-full bg-gradient-to-r from-[#6f43d6]/80 to-[#d77ad8]/70 px-4 py-2 text-[12px] font-medium text-white ring-1 ring-white/40 backdrop-blur-md">
              Sending 0.5 SOL…
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
