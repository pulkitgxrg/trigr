import type { WorkflowRun, Zap } from "@/lib/types"
import RunRow from "./RunRow"

export default function RunList({
  runs,
  zap,
  now,
  onDelete,
}: {
  runs: WorkflowRun[]
  zap: Zap
  now: number
  onDelete: (runId: string) => Promise<string | null>
}) {
  return (
    <ul className="space-y-2.5">
      {runs.map((run) => (
        <RunRow key={run.id} run={run} zap={zap} now={now} onDelete={onDelete} />
      ))}
    </ul>
  )
}
