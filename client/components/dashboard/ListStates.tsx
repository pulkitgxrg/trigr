import Link from "next/link"
import { ChevronRight, Plus, RotateCw } from "lucide-react"
import { ROUTES, TINT } from "@/lib/constants"
import ArrowConnector from "@/components/common/ArrowConnector"
import ZapCardSkeleton from "./ZapCardSkeleton"

const GRID = "grid gap-4 md:grid-cols-2 xl:grid-cols-3"
const SKELETON_COUNT = 6

export function LoadingGrid() {
  return (
    <div className={GRID} aria-busy="true" aria-label="Loading workflows">
      {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
        <ZapCardSkeleton key={i} />
      ))}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-[28px] border border-dashed border-neutral-300 px-6 py-16 text-center">
      <p className="text-[15px] font-medium text-neutral-900">{message}</p>
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={onRetry}
          className="flex items-center gap-2 rounded-full bg-neutral-950 px-4 py-2.5 text-[13px] font-medium text-white"
        >
          <RotateCw className="h-3.5 w-3.5" /> Try again
        </button>
        <Link href={ROUTES.login} className="rounded-full bg-white px-4 py-2.5 text-[13px] font-medium text-neutral-900 ring-1 ring-black/5">
          Sign in
        </Link>
      </div>
    </div>
  )
}

export function EmptyState() {
  return (
    <div className="flex flex-col items-center rounded-[28px] border border-dashed border-neutral-300 bg-white/40 px-6 py-20 text-center">
      <div className="flex items-center gap-1.5" aria-hidden>
        <span className="h-12 w-12 rounded-[16px]" style={{ background: TINT.rose.bg }} />
        <ArrowConnector />
        <span className="h-12 w-12 rounded-[16px]" style={{ background: TINT.sky.bg }} />
        <ArrowConnector />
        <span className="h-12 w-12 rounded-[16px] border border-dashed border-neutral-300" />
      </div>
      <h3 className="mt-6 text-[17px] font-medium tracking-tight text-neutral-900">No workflows yet</h3>
      <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-neutral-500">
        Connect a trigger to the actions that should follow it. Your first one takes about a minute.
      </p>
      <Link
        href={ROUTES.createWorkflow}
        className="mt-6 flex items-center gap-2 rounded-full bg-neutral-950 px-4 py-2.5 text-[13px] font-medium text-white transition-transform active:scale-[0.98]"
      >
        Build a workflow <ChevronRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  )
}

export function NoMatches({ query }: { query: string }) {
  return (
    <p className="rounded-[28px] bg-white px-6 py-12 text-center text-[13.5px] text-neutral-500">
      Nothing matches &ldquo;{query}&rdquo;.
    </p>
  )
}

export function NewWorkflowCard() {
  return (
    <Link
      href={ROUTES.createWorkflow}
      className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-[28px] border border-dashed border-neutral-300 text-[13px] font-medium text-neutral-500 transition-colors hover:border-neutral-400 hover:bg-white/50 hover:text-neutral-900"
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
        <Plus className="h-4 w-4" />
      </span>
      New workflow
    </Link>
  )
}

export { GRID as ZAP_GRID }
