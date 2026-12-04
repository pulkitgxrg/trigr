import { Plus } from "lucide-react"
import { describe } from "@/lib/editor"
import { prettyName } from "@/lib/format"
import type { AvailableApp, StepType } from "@/lib/types"
import AppImage from "@/components/common/AppImage"

export default function LibraryRow({
  app,
  type,
  onAdd,
  onDragStart,
}: {
  app: AvailableApp
  type: StepType
  onAdd: (app: AvailableApp, type: StepType) => void
  onDragStart: (app: AvailableApp, type: StepType) => void
}) {
  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => {
        onDragStart(app, type)
        e.dataTransfer.effectAllowed = "copy"
      }}
      onClick={() => onAdd(app, type)}
      className="group flex w-full items-start gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-white/70 active:scale-[0.99]"
    >
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
        <AppImage app={app} size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-medium text-neutral-900">{prettyName(app.name)}</span>
        <span className="block truncate text-[11.5px] leading-snug text-neutral-500">{describe(app, type)}</span>
      </span>
      <Plus className="mt-2 h-3.5 w-3.5 shrink-0 text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  )
}
