import type { AvailableApp, StepType } from "@/lib/types"
import LibraryGroup from "./LibraryGroup"

export type OpenGroups = Record<StepType, boolean>

export default function LibraryPanel({
  triggers,
  actions,
  loading,
  filtering,
  openGroups,
  onToggleGroup,
  onAdd,
  onDragStart,
  triggerCount,
  actionCount,
}: {
  triggers: AvailableApp[]
  actions: AvailableApp[]
  loading: boolean
  filtering: boolean
  openGroups: OpenGroups
  onToggleGroup: (type: StepType) => void
  onAdd: (app: AvailableApp, type: StepType) => void
  onDragStart: (app: AvailableApp, type: StepType) => void
  triggerCount: number
  actionCount: number
}) {
  const shared = { loading, filtering, onAdd, onDragStart }

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <p className="px-2 pb-1 pt-1 text-[10.5px] font-medium uppercase tracking-[0.08em] text-neutral-500">Library</p>
        <LibraryGroup type="trigger" label="Triggers" apps={triggers} open={openGroups.trigger} onToggle={() => onToggleGroup("trigger")} {...shared} />
        <LibraryGroup type="action" label="Actions" apps={actions} open={openGroups.action} onToggle={() => onToggleGroup("action")} {...shared} />
      </div>
      <div className="mt-2 rounded-2xl bg-white/60 px-3 py-2.5 text-[12px] text-neutral-600">
        <span className="tabular-nums">{triggerCount}</span> trigger · <span className="tabular-nums">{actionCount}</span>{" "}
        {actionCount === 1 ? "action" : "actions"}
      </div>
    </>
  )
}
