import { prettyName } from "@/lib/format"
import { formatDuration, type StepRow } from "@/lib/runs"
import StatusBadge from "./StatusBadge"
import { ERROR_TEXT } from "./runStatus"

export default function RunStepItem({ row, index }: { row: StepRow; index: number }) {
  const showDuration = row.durationMs !== null && row.status !== "skipped"
  
  return (
    <li className="flex items-start gap-3 rounded-2xl bg-neutral-50 px-3.5 py-3">
      <span className="mt-0.5 w-5 shrink-0 text-[12px] tabular-nums text-neutral-400">{index + 1}</span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13.5px] font-medium text-neutral-900">{prettyName(row.name)}</span>
          <StatusBadge status={row.status} />
          {showDuration && (
            <span className="text-[12px] tabular-nums text-neutral-400">{formatDuration(row.durationMs ?? 0)}</span>
          )}
        </div>
        {row.message && (
          <p
            className={`mt-1.5 break-words text-[12.5px] leading-relaxed ${row.status === "failed" ? ERROR_TEXT : "text-neutral-600"}`}
          >
            {row.message}
          </p>
        )}
      </div>
    </li>
  )
}
