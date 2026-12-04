import { lineGrid } from "@/lib/svg"

export default function DarkGrid({
  size = 72,
  mask = "radial-gradient(ellipse 70% 60% at 50% 55%, #000 30%, transparent 75%)",
  className = "opacity-60",
}: {
  size?: number
  mask?: string
  className?: string
}) {
  return <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`} style={lineGrid(size, mask)} />
}
