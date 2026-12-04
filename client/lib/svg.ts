import { COLORS } from "./constants"

export const NOISE_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

export const DOT_GRID = {
  backgroundImage: `radial-gradient(circle, ${COLORS.dot} 1px, transparent 1.2px)`,
  backgroundSize: "22px 22px",
} as const

export const lineGrid = (size: number, mask: string) => ({
  backgroundImage:
    "linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px)",
  backgroundSize: `${size}px ${size}px`,
  maskImage: mask,
  WebkitMaskImage: mask,
})

export const HERO_SKY =
  "radial-gradient(60% 50% at 18% 18%, rgba(255,255,255,.55), transparent 70%), linear-gradient(180deg, #b9c8ef 0%, #cfc6f0 38%, #c3b0ee 62%, #a98fe6 100%)"

export const HERO_CLOUDS = [
  {
    className: "top-[12%] h-24",
    background: "linear-gradient(90deg, transparent, rgba(255,255,255,.55) 30%, rgba(232,210,245,.5) 60%, transparent)",
  },
  {
    className: "top-[30%] h-16 opacity-70",
    background: "linear-gradient(90deg, rgba(200,170,235,.7), transparent 45%, rgba(255,255,255,.5) 80%, transparent)",
  },
] as const

export const HERO_HILLS = {
  viewBox: "0 0 1200 500",
  layers: [
    { id: "h1", from: "#b48cf0", to: "#6f43d6", opacity: 0.85, d: "M0 210 C 180 130, 330 200, 520 170 S 860 90, 1200 160 L1200 500 L0 500Z" },
    { id: "h2", from: "#d77ad8", to: "#7a3fd0", opacity: 0.9, d: "M0 300 C 220 220, 380 330, 620 270 S 980 200, 1200 280 L1200 500 L0 500Z" },
    { id: "h3", from: "#8f5ee6", to: "#4a23a8", opacity: 1, d: "M0 390 C 260 330, 460 420, 720 370 S 1040 330, 1200 380 L1200 500 L0 500Z" },
  ],
} as const

export const HUB = {
  viewBox: "0 0 1000 360",
  center: { x: 500, y: 180 },
  node: { w: 216, h: 54, inset: 40 },
  polygon: "500,122 550,151 550,209 500,238 450,209 450,151",
  glyph: {
    transform: "translate(486 150) scale(1.15)",
    rects: [
      { x: 3, y: 3, width: 8, height: 8, rx: 2 },
      { x: 13, y: 13, width: 8, height: 8, rx: 2 },
    ],
    path: "M7 11v4a2 2 0 0 0 2 2h4",
  },
} as const

export const ARROW_CONNECTOR = {
  viewBox: "0 0 22 10",
  path: "M1 5h17M15 1.5 19 5l-4 3.5",
} as const

export const MARKER_ARROW = "M 0 1.5 L 8 5 L 0 8.5"

export const BUILDER_PREVIEW = {
  viewBox: "0 0 800 400",
  edges: [
    { d: "M 238 170 C 290 170, 290 250, 342 250", stroke: "#2e9fd3" },
    { d: "M 458 250 C 510 250, 510 170, 562 170", stroke: "#8466dc" },
  ],
  nodeSize: 118,
} as const
