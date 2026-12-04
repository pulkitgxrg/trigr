import { COLORS } from "@/lib/constants"
import { BUILDER_NODES } from "@/lib/content"
import { BUILDER_PREVIEW, DOT_GRID } from "@/lib/svg"

function PreviewNode({ node }: { node: (typeof BUILDER_NODES)[number] }) {
  const { icon: Icon, x, y, title, sub, bg, selected } = node
  return (
    <foreignObject x={x} y={y} width={BUILDER_PREVIEW.nodeSize} height={BUILDER_PREVIEW.nodeSize}>
      <div
        className={`flex h-full w-full flex-col items-center justify-center rounded-[26px] text-center ${selected ? "bg-neutral-950 text-white" : "text-neutral-900"}`}
        style={selected ? undefined : { background: bg }}
      >
        <Icon className={`mb-2 h-7 w-7 ${selected ? "" : "text-neutral-800"}`} stroke={1.5} />
        <span className="text-[12px] font-medium">{title}</span>
        <span className={`text-[10px] ${selected ? "text-neutral-400" : "text-neutral-500"}`}>{sub}</span>
      </div>
    </foreignObject>
  )
}

function InspectorMock() {
  return (
    <div className="hidden w-60 shrink-0 p-3 lg:block">
      <div className="h-full rounded-[22px] p-4" style={{ background: COLORS.mint }}>
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-neutral-500">Step 2</p>
        <p className="mt-3 text-[12px] font-medium text-neutral-700">Recipient</p>
        <div className="mt-1.5 rounded-xl bg-white px-3 py-2 text-[12px] text-neutral-500">{"{customer.email}"}</div>
        <p className="mt-3 text-[12px] font-medium text-neutral-700">Body</p>
        <div className="mt-1.5 h-20 rounded-xl bg-white px-3 py-2 text-[12px] leading-relaxed text-neutral-500">
          Thanks for your order, {"{customer.name}"}.
        </div>
      </div>
    </div>
  )
}

export default function BuilderPreview() {
  return (
    <div aria-hidden className="mt-14 overflow-hidden rounded-[28px] ring-1 ring-white/10" style={{ background: COLORS.page }}>
      <div className="flex">
        <div className="hidden w-14 shrink-0 bg-neutral-950 sm:block" />
        <div className="relative h-[340px] flex-1 sm:h-[400px]" style={DOT_GRID}>
          <span className="absolute left-5 top-5 rounded-full border border-black/5 bg-white px-4 py-2 text-[13px] font-medium text-neutral-900">
            Order paid
          </span>
          <svg className="absolute inset-0 h-full w-full" viewBox={BUILDER_PREVIEW.viewBox} preserveAspectRatio="xMidYMid meet">
            {BUILDER_PREVIEW.edges.map((e) => (
              <path key={e.d} d={e.d} fill="none" stroke={e.stroke} strokeWidth="1.5" />
            ))}
            {BUILDER_NODES.map((n) => (
              <PreviewNode key={n.title} node={n} />
            ))}
          </svg>
          <span className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-black/5 bg-white p-1.5">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-7 w-7 rounded-full ${i === 1 ? "bg-neutral-950" : "bg-neutral-100"}`} />
            ))}
          </span>
        </div>
        <InspectorMock />
      </div>
    </div>
  )
}
