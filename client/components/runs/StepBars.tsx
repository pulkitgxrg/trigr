import type { StepRow } from "@/lib/runs"
import { RUN_STATUS } from "./runStatus"

export default function StepBars({ rows }: { rows: StepRow[] }) {
  return (
    <span className="hidden items-center gap-1 sm:flex" aria-hidden>
      {rows.map((r) => (
        <span key={r.key} className="h-2 w-6 rounded-full" style={{ background: RUN_STATUS[r.status].bar }} />
      ))}
    </span>
  )
}
