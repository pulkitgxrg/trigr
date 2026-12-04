import Link from "next/link"
import { LogOut, Plus, Search } from "lucide-react"
import { ROUTES } from "@/lib/constants"

export default function DashboardHeader({
  query,
  onQueryChange,
  onLogout,
}: {
  query: string
  onQueryChange: (value: string) => void
  onLogout: () => void
}) {
  return (
    <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-neutral-500">Dashboard</p>
        <h1 className="mt-1 text-[28px] font-medium tracking-tight text-neutral-950 sm:text-[32px]">Your workflows</h1>
      </div>
      <div className="flex items-center gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-black/5 bg-white px-4 sm:w-64 sm:flex-none">
          <Search className="h-4 w-4 shrink-0 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search workflows"
            className="w-full bg-transparent text-[13px] outline-none placeholder:text-neutral-400"
          />
        </label>
        <Link
          href={ROUTES.createWorkflow}
          className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-neutral-950 pl-1.5 pr-4 text-[13px] font-medium text-white transition-transform active:scale-[0.98]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
            <Plus className="h-4 w-4" />
          </span>
          New workflow
        </Link>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/5 bg-white text-neutral-600 transition-colors hover:text-neutral-950 sm:hidden"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
}
