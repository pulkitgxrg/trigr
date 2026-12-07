import { cn } from "@/lib/utils"

export default function SkeletonBlock({ className, tone = "light" }: { className?: string; tone?: "light" | "glass" }) {
  return <div aria-hidden className={cn(tone === "glass" ? "animate-pulse bg-white/70" : "shimmer bg-neutral-100", className)} />
}
