import { ChevronDown, ChevronRight } from "lucide-react"
import type { AvailableApp, StepType } from "@/lib/types"
import { LibraryRowSkeleton } from "@/components/skeletons"
import LibraryRow from "./LibraryRow"

const SKELETON_ROWS = [0, 1]

export default function LibraryGroup({
  type,
  label,
  apps,
  open,
  loading,
  filtering,
  onToggle,
  onAdd,
  onDragStart,
}: {
  type: StepType
  label: string
  apps: AvailableApp[]
  open: boolean
  loading: boolean
  filtering: boolean
  onToggle: () => void
  onAdd: (app: AvailableApp, type: StepType) => void
  onDragStart: (app: AvailableApp, type: StepType) => void
}) {
  const Chevron = open ? ChevronDown : ChevronRight

  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-1.5 px-2 py-2 text-[13px] font-medium text-neutral-800"
      >
        <Chevron className="h-3.5 w-3.5 text-neutral-500" />
        {label}
        <span className="ml-auto text-[11px] font-normal tabular-nums text-neutral-400">{apps.length}</span>
      </button>
      {open && (
        <div className="space-y-0.5 pb-2">
          {loading ? (
            SKELETON_ROWS.map((i) => <LibraryRowSkeleton key={i} />)
          ) : apps.length === 0 ? (
            <p className="px-2 py-2 text-[12px] text-neutral-500">{filtering ? "No matches." : "Nothing available yet."}</p>
          ) : (
            apps.map((app) => <LibraryRow key={app.id} app={app} type={type} onAdd={onAdd} onDragStart={onDragStart} />)
          )}
        </div>
      )}
    </div>
  )
}
