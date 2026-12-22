import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { ROUTES } from "@/lib/constants"

export default function WorkflowNameInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="pointer-events-none absolute left-4 right-4 top-4 flex items-center gap-2 sm:left-6 sm:top-5">
      <Link
        href={ROUTES.dashboard}
        aria-label="Back to dashboard"
        className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full bg-neutral-950 text-white sm:hidden"
      >
        <ArrowLeft className="h-4 w-4" />
      </Link>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Workflow name"
        placeholder="Untitled workflow"
        maxLength={100}
        className="pointer-events-auto h-10 w-full max-w-[260px] rounded-full border border-black/5 bg-white/90 px-4 text-[14px] font-medium text-neutral-900 placeholder:text-neutral-400 shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none backdrop-blur transition-shadow focus:ring-2 focus:ring-neutral-900/10"
      />
    </div>
  )
}
