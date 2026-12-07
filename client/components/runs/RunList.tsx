import type { WorkflowRun, Zap } from "@/lib/types"
import RunRow from "./RunRow"

export default function RunList({ runs, zap, now }: { runs: WorkflowRun[]; zap: Zap; now: number }) {
  return (
    <ul className="space-y-2.5">
      {runs.map((run) => (
        <RunRow key={run.id} run={run} zap={zap} now={now} />
      ))}
    </ul>
  )
}
