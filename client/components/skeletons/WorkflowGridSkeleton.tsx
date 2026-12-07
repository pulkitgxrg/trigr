import { ZAP_GRID } from "@/lib/constants"
import ZapCardSkeleton from "./ZapCardSkeleton"

const COUNT = 6

export default function WorkflowGridSkeleton() {
  return (
    <div className={ZAP_GRID} aria-busy="true" aria-label="Loading workflows">
      {Array.from({ length: COUNT }).map((_, i) => (
        <ZapCardSkeleton key={i} />
      ))}
    </div>
  )
}
