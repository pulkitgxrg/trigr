import { Link2 } from "lucide-react"
import { TINTS } from "@/lib/constants"
import { CANVAS_H, CANVAS_W, connectorPath, markerId } from "@/lib/editor"
import { tintFor } from "@/lib/format"
import { MARKER_ARROW } from "@/lib/svg"
import type { WorkflowStep } from "@/lib/types"

function edgesOf(chain: WorkflowStep[]) {
  return chain.slice(1).map((step, i) => ({
    id: step.id,
    stroke: tintFor(step.app.name).stroke,
    ...connectorPath(chain[i].position, step.position),
  }))
}

export default function CanvasEdges({ chain }: { chain: WorkflowStep[] }) {
  const edges = edgesOf(chain)

  return (
    <>
      <svg className="pointer-events-none absolute inset-0" width={CANVAS_W} height={CANVAS_H}>
        <defs>
          {TINTS.map((t) => (
            <marker
              key={t.stroke}
              id={markerId(t.stroke)}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d={MARKER_ARROW} fill="none" stroke={t.stroke} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
          ))}
        </defs>
        {edges.map((e) => (
          <path
            key={e.id}
            d={e.d}
            fill="none"
            stroke={e.stroke}
            strokeWidth={1.5}
            strokeLinecap="round"
            markerEnd={`url(#${markerId(e.stroke)})`}
          />
        ))}
      </svg>
      {edges.map((e) => (
        <span
          key={`pill-${e.id}`}
          className="pointer-events-none absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/5 bg-white text-neutral-500 shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
          style={{ left: e.mid.x, top: e.mid.y }}
        >
          <Link2 className="h-2.5 w-2.5" />
        </span>
      ))}
    </>
  )
}
