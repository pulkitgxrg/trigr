import type { StepRow } from "@/lib/runs"
import type { WorkflowRun } from "@/lib/types"
import RunPayload from "./RunPayload"
import RunStepItem from "./RunStepItem"

export default function RunDetails({ run, rows }: { run: WorkflowRun; rows: StepRow[] }) {
  return (
    <div className="border-t border-black/[0.05] px-4 pb-5 pt-4 sm:px-5">
      <ol className="space-y-2">
        {rows.map((row, i) => (
          <RunStepItem key={row.key} row={row} index={i} />
        ))}
      </ol>
      {run.status === "unknown" && (
        <p className="mt-3 text-[12.5px] text-neutral-500">This run happened before run history was turned on.</p>
      )}
      <RunPayload value={run.metadata} />
      <p className="mt-3 font-mono text-[11px] text-neutral-400">Run {run.id}</p>
    </div>
  )
}
