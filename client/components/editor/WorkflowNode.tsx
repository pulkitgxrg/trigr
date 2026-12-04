import type { PointerEvent as ReactPointerEvent } from "react"
import { Plus, X } from "lucide-react"
import { NODE_SIZE, describe } from "@/lib/editor"
import { prettyName, tintFor } from "@/lib/format"
import type { WorkflowStep } from "@/lib/types"
import AppImage from "@/components/common/AppImage"

const BASE =
  "group absolute flex cursor-grab touch-none select-none flex-col items-center justify-center rounded-[30px] text-center outline-none transition-[box-shadow,background-color,color] duration-200 focus-visible:ring-2 focus-visible:ring-neutral-900/30"
const SELECTED = "bg-neutral-950 text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)]"
const IDLE =
  "text-neutral-900 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_6px_18px_-12px_rgba(0,0,0,0.25)] hover:shadow-[0_10px_24px_-14px_rgba(0,0,0,0.35)]"

export default function WorkflowNode({
  step,
  selected,
  isLast,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onSelect,
  onRemove,
  onAppend,
}: {
  step: WorkflowStep
  selected: boolean
  isLast: boolean
  onPointerDown: (e: ReactPointerEvent, step: WorkflowStep) => void
  onPointerMove: (e: ReactPointerEvent) => void
  onPointerUp: (step: WorkflowStep) => void
  onSelect: (id: string) => void
  onRemove: (id: string) => void
  onAppend: () => void
}) {
  const name = prettyName(step.app.name)

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${name} ${step.type}`}
      onPointerDown={(e) => onPointerDown(e, step)}
      onPointerMove={onPointerMove}
      onPointerUp={() => onPointerUp(step)}
      onKeyDown={(e) => e.key === "Enter" && onSelect(step.id)}
      className={`${BASE} ${selected ? SELECTED : IDLE}`}
      style={{
        left: step.position.x,
        top: step.position.y,
        width: NODE_SIZE,
        height: NODE_SIZE,
        background: selected ? undefined : tintFor(step.app.name).bg,
      }}
    >
      <span className={`mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl text-neutral-900 ${selected ? "bg-white" : "bg-white/60"}`}>
        <AppImage app={step.app} size={26} />
      </span>
      <span className="max-w-[112px] truncate text-[13px] font-medium leading-tight">{name}</span>
      <span className={`mt-0.5 max-w-[112px] truncate text-[11px] ${selected ? "text-neutral-400" : "text-neutral-500"}`}>
        {step.type === "trigger" ? "Trigger" : describe(step.app, step.type)}
      </span>

      <button
        type="button"
        onClick={() => onRemove(step.id)}
        aria-label={`Remove ${name}`}
        className={`absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 ${
          selected ? "text-neutral-400 hover:bg-white/10 hover:text-white" : "text-neutral-500 hover:bg-white/70"
        }`}
      >
        <X className="h-3.5 w-3.5" />
      </button>

      {isLast && (
        <button
          type="button"
          onClick={onAppend}
          aria-label="Add next step"
          className="absolute -bottom-3 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border border-black/5 bg-white text-neutral-600 shadow-[0_2px_6px_rgba(0,0,0,0.08)] transition-transform hover:scale-110"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  )
}
