import { Loader2, Send } from "lucide-react"

export function PublishLabel({ saving, editing = false }: { saving: boolean; editing?: boolean }) {
  if (editing) return <>{saving ? "Saving…" : "Save changes"}</>
  return <>{saving ? "Publishing…" : "Publish workflow"}</>
}

export function PublishIcon({ saving }: { saving: boolean }) {
  return saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-3.5 w-3.5" />
}

export default function PublishPill({
  saving,
  editing = false,
  error,
  onPublish,
}: {
  saving: boolean
  editing?: boolean
  error: string | null
  onPublish: () => void
}) {
  return (
    <div className="absolute bottom-5 left-4 flex flex-col items-start gap-2 sm:left-6">
      {error && (
        <p role="alert" className="max-w-[240px] rounded-xl bg-red-50 px-3 py-2 text-[12px] text-red-700 ring-1 ring-red-100">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={onPublish}
        disabled={saving}
        className="hidden items-center gap-3 rounded-full border border-black/5 bg-white py-1.5 pl-1.5 pr-5 text-[13px] font-medium text-neutral-900 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.2)] transition-transform active:scale-[0.98] disabled:opacity-70 lg:flex"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-950 text-white">
          <PublishIcon saving={saving} />
        </span>
        <PublishLabel saving={saving} editing={editing} />
      </button>
    </div>
  )
}
