import { Plus } from "lucide-react"
import { prettyName } from "@/lib/format"
import type { AvailableApp, StepType } from "@/lib/types"
import AppImage from "@/components/common/AppImage"

export default function QuickAddStrip({
  triggers,
  actions,
  onBrowse,
  onAdd,
  onDragStart,
}: {
  triggers: AvailableApp[]
  actions: AvailableApp[]
  onBrowse: () => void
  onAdd: (app: AvailableApp, type: StepType) => void
  onDragStart: (app: AvailableApp, type: StepType) => void
}) {
  const items = [
    ...triggers.map((app) => ({ app, type: "trigger" as const })),
    ...actions.map((app) => ({ app, type: "action" as const })),
  ]

  return (
    <aside className="hidden w-14 shrink-0 flex-col items-center gap-2 border-r border-black/5 bg-white py-5 md:flex">
      <button
        type="button"
        onClick={onBrowse}
        aria-label="Browse steps"
        className="mb-3 flex h-9 w-9 items-center justify-center rounded-full text-neutral-700 transition-colors hover:bg-neutral-100"
      >
        <Plus className="h-[18px] w-[18px]" />
      </button>
      {items.map(({ app, type }) => (
        <button
          key={`${type}-${app.id}`}
          type="button"
          draggable
          onDragStart={() => onDragStart(app, type)}
          onClick={() => onAdd(app, type)}
          title={`Add ${prettyName(app.name)}`}
          className="flex h-10 w-10 items-center justify-center rounded-xl transition-colors hover:bg-neutral-100"
        >
          <AppImage app={app} size={20} />
        </button>
      ))}
    </aside>
  )
}
