import { LayoutGrid, Maximize2, Minus, Plus, Trash2 } from "lucide-react"
import { MAX_ZOOM, MIN_ZOOM } from "@/lib/editor"
import ToolButton from "./ToolButton"

const ICON = "h-4 w-4"

export default function EditorToolbar({
  zoom,
  canArrange,
  canClear,
  onArrange,
  onZoom,
  onResetZoom,
  onFit,
  onClear,
}: {
  zoom: number
  canArrange: boolean
  canClear: boolean
  onArrange: () => void
  onZoom: (delta: number) => void
  onResetZoom: () => void
  onFit: () => void
  onClear: () => void
}) {
  return (
    <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-black/5 bg-white/90 p-1.5 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.2)] backdrop-blur">
      <ToolButton label="Tidy layout" onClick={onArrange} disabled={!canArrange}>
        <LayoutGrid className={ICON} />
      </ToolButton>
      <ToolButton label="Zoom out" onClick={() => onZoom(-0.1)} disabled={zoom <= MIN_ZOOM}>
        <Minus className={ICON} />
      </ToolButton>
      <button
        type="button"
        onClick={onResetZoom}
        aria-label="Reset zoom"
        className="h-9 min-w-12 rounded-full px-2 text-[12px] font-medium tabular-nums text-neutral-600 transition-colors hover:bg-neutral-100"
      >
        {Math.round(zoom * 100)}%
      </button>
      <ToolButton label="Zoom in" onClick={() => onZoom(0.1)} disabled={zoom >= MAX_ZOOM}>
        <Plus className={ICON} />
      </ToolButton>
      <ToolButton label="Fit to start" onClick={onFit}>
        <Maximize2 className={ICON} />
      </ToolButton>
      <span className="mx-1 h-5 w-px bg-black/10" />
      <ToolButton label="Clear canvas" onClick={onClear} disabled={!canClear}>
        <Trash2 className={ICON} />
      </ToolButton>
    </div>
  )
}
