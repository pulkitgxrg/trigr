import { Search, X } from "lucide-react"
import { COLORS } from "@/lib/constants"
import { PublishIcon, PublishLabel } from "./PublishButton"

export default function SidePanel({
  open,
  query,
  saving,
  editing = false,
  onQueryChange,
  onClose,
  onPublish,
  children,
}: {
  open: boolean
  query: string
  saving: boolean
  editing?: boolean
  onQueryChange: (value: string) => void
  onClose: () => void
  onPublish: () => void
  children: React.ReactNode
}) {
  return (
    <aside
      className={`${open ? "fixed inset-x-3 bottom-3 top-16 z-50 flex" : "hidden"} w-auto flex-col md:relative md:inset-auto md:z-auto md:flex md:w-[320px] md:shrink-0 md:py-4 md:pr-4`}
    >
      <div className="mb-3 flex items-center gap-2">
        <label className="flex h-11 flex-1 items-center gap-2.5 rounded-full border border-black/5 bg-white px-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
          <Search className="h-4 w-4 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search apps"
            className="w-full bg-transparent text-[13px] text-neutral-900 placeholder:text-neutral-400 outline-none"
          />
        </label>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-neutral-600 md:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div
        className="flex min-h-0 flex-1 flex-col rounded-[28px] p-3 shadow-[0_1px_0_rgba(255,255,255,0.6)_inset]"
        style={{ background: COLORS.mint }}
      >
        {children}
        <button
          type="button"
          onClick={onPublish}
          disabled={saving}
          className="mt-2 flex items-center justify-center gap-2 rounded-full bg-neutral-950 py-3 text-[13px] font-medium text-white transition-transform active:scale-[0.98] disabled:opacity-70 lg:hidden"
        >
          <PublishIcon saving={saving} />
          <PublishLabel saving={saving} editing={editing} />
        </button>
      </div>
    </aside>
  )
}
