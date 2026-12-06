import { APP_NAME, COLORS } from "@/lib/constants"
import { HUB_INPUTS, HUB_OUTPUTS } from "@/lib/content"
import { HUB } from "@/lib/svg"

const IDLE = "rgba(255,255,255,.14)"
const { w: W, h: H, inset } = HUB.node
const { x: CX, y: CY } = HUB.center
const LEFT_X = inset
const RIGHT_X = 1000 - inset - W

type HubNode = { x: number; y: number; title: string; sub: string; active: boolean }

const inputPath = (y: number) => `M ${LEFT_X + W} ${y} C 360 ${y}, 360 ${CY}, ${CX - 50} ${CY}`
const outputPath = (y: number) => `M ${CX + 50} ${CY} C 640 ${CY}, 640 ${y}, ${RIGHT_X} ${y}`

function Edge({ d, active }: { d: string; active: boolean }) {
  return <path d={d} fill="none" stroke={active ? COLORS.lime : IDLE} strokeWidth={active ? 1.5 : 1} />
}

function Node({ x, y, title, sub, active }: HubNode) {
  return (
    <g opacity={active ? 1 : 0.45}>
      <rect x={x} y={y - H / 2} width={W} height={H} rx="12" fill="#151615" stroke="rgba(255,255,255,.1)" />
      <rect x={x + 12} y={y - 13} width="26" height="26" rx="7" fill="rgba(255,255,255,.06)" />
      <circle cx={x + 25} cy={y} r="3.5" fill={active ? COLORS.lime : "rgba(255,255,255,.35)"} />
      <text x={x + 50} y={y - 3} fill="#fff" fontSize="13" fontWeight="500">{title}</text>
      <text x={x + 50} y={y + 14} fill="rgba(255,255,255,.45)" fontSize="11">{sub}</text>
    </g>
  )
}

function Hub() {
  return (
    <>
      <polygon points={HUB.polygon} fill="#101110" stroke="rgba(198,243,107,.55)" strokeWidth="1.2" />
      <g transform={HUB.glyph.transform} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {HUB.glyph.rects.map((r) => (
          <rect key={`${r.x}-${r.y}`} {...r} />
        ))}
        <path d={HUB.glyph.path} />
      </g>
      <text x={CX} y={CY + 20} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="500">{APP_NAME}</text>
    </>
  )
}

export default function HubDiagram() {
  const nodes: HubNode[] = [
    ...HUB_INPUTS.map((n) => ({ ...n, x: LEFT_X })),
    ...HUB_OUTPUTS.map((n) => ({ ...n, x: RIGHT_X })),
  ]

  return (
    <svg
      viewBox={HUB.viewBox}
      className="h-auto w-full"
      role="img"
      aria-label={`A webhook enters ${APP_NAME}, which runs email, Slack, Discord and HTTP actions in order`}
    >
      <defs>
        <radialGradient id="hub-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={COLORS.lime} stopOpacity=".35" />
          <stop offset="1" stopColor={COLORS.lime} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={CX} cy={CY} r="140" fill="url(#hub-glow)" />
      {HUB_INPUTS.map((n) => (
        <Edge key={`in-${n.y}`} d={inputPath(n.y)} active={n.active} />
      ))}
      {HUB_OUTPUTS.map((n) => (
        <Edge key={`out-${n.y}`} d={outputPath(n.y)} active={n.active} />
      ))}
      {nodes.map((n) => (
        <Node key={`${n.x}-${n.y}`} {...n} />
      ))}
      <Hub />
    </svg>
  )
}
