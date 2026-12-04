import { ARROW_CONNECTOR } from "@/lib/svg"

export default function ArrowConnector() {
  return (
    <svg width="22" height="10" viewBox={ARROW_CONNECTOR.viewBox} className="shrink-0 text-neutral-300" aria-hidden>
      <path
        d={ARROW_CONNECTOR.path}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
