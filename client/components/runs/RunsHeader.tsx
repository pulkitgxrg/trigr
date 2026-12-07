import Link from "next/link"
import type { ComponentProps } from "react"
import { ArrowLeft, Pencil, RotateCw } from "lucide-react"
import { ROUTES } from "@/lib/constants"
import { PillButton, PillLink } from "@/components/common/Pill"
import ClearHistoryButton from "./ClearHistoryButton"

export default function RunsHeader({
  workflowId,
  title,
  refreshing,
  canClear,
  onRefresh,
  onClear,
}: {
  workflowId: string
  title: string
  refreshing: boolean
  canClear: boolean
  onRefresh: () => void
  onClear: ComponentProps<typeof ClearHistoryButton>["onClear"]
}) {
  return (
    <>
      <Link
        href={ROUTES.dashboard}
        className="inline-flex items-center gap-1.5 text-[13px] text-neutral-500 transition-colors hover:text-neutral-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Dashboard
      </Link>
      <header className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-500">Run history</p>
          <h1 className="mt-1 truncate text-[26px] font-medium tracking-tight text-neutral-950 sm:text-[30px]">{title}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <PillButton variant="light" onClick={onRefresh} disabled={refreshing}>
            <RotateCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin motion-reduce:animate-none" : ""}`} />
            Refresh
          </PillButton>
          <ClearHistoryButton disabled={!canClear} onClear={onClear} />
          <PillLink href={ROUTES.editWorkflow(workflowId)}>
            <Pencil className="h-3.5 w-3.5" /> Edit workflow
          </PillLink>
        </div>
      </header>
      <p className="mt-2 text-[13px] text-neutral-500">The last 25 runs, newest first. Updates on its own while a run is in progress.</p>
    </>
  )
}
