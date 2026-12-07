import type { DisplayStatus } from "@/lib/runs"
import { RUN_STATUS } from "./runStatus"

export default function StatusBadge({ status }: { status: DisplayStatus }) {
  const { label, className, icon: Icon } = RUN_STATUS[status]
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium ${className}`}>
      <Icon className={`h-3.5 w-3.5 ${status === "running" ? "animate-spin motion-reduce:animate-none" : ""}`} />
      {label}
    </span>
  )
}
