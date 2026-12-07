"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { formatDuration, fullDate, runDuration, stepRows, timeAgo } from "@/lib/runs"
import type { WorkflowRun, Zap } from "@/lib/types"
import RunDetails from "./RunDetails"
import StatusBadge from "./StatusBadge"
import StepBars from "./StepBars"
import { ERROR_TEXT } from "./runStatus"

export default function RunRow({
  run,
  zap,
  now,
  onDelete,
}: {
  run: WorkflowRun
  zap: Zap
  now: number
  onDelete: (runId: string) => Promise<string | null>
}) {
  const [open, setOpen] = useState(false)
  const rows = stepRows(run, zap)
  const duration = runDuration(run)
  const legacy = run.status === "unknown"
  const failure = rows.find((r) => r.status === "failed")?.message

  return (
    <li className="rounded-[22px] border border-black/[0.04] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 rounded-[22px] px-4 py-3.5 text-left transition-colors hover:bg-neutral-50 sm:px-5"
      >
        <StatusBadge status={run.status} />
        <div className="min-w-0 flex-1">
          {legacy ? (
            <p className="truncate text-[13.5px] text-neutral-500">Before run history</p>
          ) : (
            <p className="truncate text-[13.5px] text-neutral-900" title={fullDate(run.createdAt)}>
              {timeAgo(run.createdAt, now)}
              {duration !== null && <span className="text-neutral-400"> · {formatDuration(duration)}</span>}
            </p>
          )}
          {failure && <p className={`mt-0.5 truncate text-[12.5px] ${ERROR_TEXT}`}>{failure}</p>}
        </div>
        <StepBars rows={rows} />
        <ChevronDown className={`h-4 w-4 shrink-0 text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <RunDetails run={run} rows={rows} onDelete={() => onDelete(run.id)} />}
    </li>
  )
}
