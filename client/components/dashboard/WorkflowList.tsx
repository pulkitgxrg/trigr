import { RotateCw } from "lucide-react"
import type { Zap } from "@/lib/types"
import ZapCard from "./ZapCard"
import { ZAP_GRID } from "@/lib/constants"
import { WorkflowGridSkeleton } from "@/components/skeletons"
import { EmptyState, ErrorState, NewWorkflowCard, NoMatches } from "./ListStates"

export default function WorkflowList({
  zaps,
  filtered,
  query,
  loading,
  error,
  onReload,
  onDelete,
}: {
  zaps: Zap[]
  filtered: Zap[]
  query: string
  loading: boolean
  error: string | null
  onReload: () => void
  onDelete: (id: string) => Promise<string | null>
}) {
  return (
    <section aria-label="Workflows" className="mt-10">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[14px] font-medium text-neutral-800">
          All workflows
          {!loading && !error && <span className="ml-2 tabular-nums text-neutral-400">{filtered.length}</span>}
        </h2>
        {!loading && (
          <button
            type="button"
            onClick={onReload}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] text-neutral-500 transition-colors hover:bg-white hover:text-neutral-900"
          >
            <RotateCw className="h-3.5 w-3.5" /> Refresh
          </button>
        )}
      </div>
      {loading ? (
        <WorkflowGridSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={onReload} />
      ) : zaps.length === 0 ? (
        <EmptyState />
      ) : filtered.length === 0 ? (
        <NoMatches query={query} />
      ) : (
        <div className={ZAP_GRID}>
          {filtered.map((zap) => (
            <ZapCard key={zap.id} zap={zap} onDelete={onDelete} />
          ))}
          <NewWorkflowCard />
        </div>
      )}
    </section>
  )
}
