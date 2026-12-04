import { Plus, Zap } from "lucide-react"
import { prettyName } from "@/lib/format"
import type { AvailableApp } from "@/lib/types"

export default function CanvasEmptyState({ firstTrigger, onAdd }: { firstTrigger?: AvailableApp; onAdd: (app: AvailableApp) => void }) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6">
      <div className="pointer-events-auto max-w-sm text-center">
        <div className="mx-auto mb-5 flex h-[104px] w-[104px] items-center justify-center rounded-[28px] border border-dashed border-neutral-300 bg-white/60">
          <Zap className="h-7 w-7 text-neutral-400" strokeWidth={1.5} />
        </div>
        <h2 className="text-[17px] font-medium tracking-tight text-neutral-900">Start with a trigger</h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-500">
          Pick the event that kicks things off, then chain the actions that should follow. Drag from the library or click to add.
        </p>
        {firstTrigger && (
          <button
            type="button"
            onClick={() => onAdd(firstTrigger)}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-4 py-2.5 text-[13px] font-medium text-white transition-transform active:scale-[0.98]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add {prettyName(firstTrigger.name)}
          </button>
        )}
      </div>
    </div>
  )
}
